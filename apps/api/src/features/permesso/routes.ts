import {
	CheckResultResponseSchema,
	PERMESSO_ERRORS,
	PERMESSO_ROUTES,
	PermessoErrorSchema,
	SetPracticeNumberRequestSchema,
	TelegramLinkResponseSchema,
	UpdateCheckHoursRequestSchema,
} from '@my-time/contracts'
import { authMacro } from '@shared/auth-macro'
import { logger } from '@shared/logger'
import { trackSseStream } from '@shared/metrics'
import { Elysia, sse } from 'elysia'
import { PERMESSO_FAILURE_REASONS } from './constants'
import { permessoService } from './service'
import { handleTelegramWebhook } from './telegram/bot'

export const permessoPlugin = new Elysia({ prefix: PERMESSO_ROUTES.prefix })
	// No auth guard — Telegram calls this directly. Authenticated via the
	// X-Telegram-Bot-Api-Secret-Token header inside handleTelegramWebhook.
	.post(PERMESSO_ROUTES.telegramWebhook, ({ request }) =>
		handleTelegramWebhook(request),
	)
	.use(authMacro)
	.guard({ auth: true }, (app) =>
		app
			.get(PERMESSO_ROUTES.root, async ({ userId }) => {
				return permessoService.getStatus(userId)
			})
			.put(
				PERMESSO_ROUTES.root,
				async ({ userId, body }) => {
					return permessoService.setPracticeNumber(userId, body.practiceNumber)
				},
				{ body: SetPracticeNumberRequestSchema },
			)
			.put(
				PERMESSO_ROUTES.schedule,
				async ({ userId, body }) => {
					return permessoService.updateCheckHours(
						userId,
						body.checkHours,
						body.timezone,
					)
				},
				{ body: UpdateCheckHoursRequestSchema },
			)
			.post(
				PERMESSO_ROUTES.check,
				async ({ userId, status }) => {
					const outcome = await permessoService.runCheck(userId)
					if (!outcome.ok)
						return status(
							'Conflict',
							PERMESSO_ERRORS.PRACTICE_NUMBER_REQUIRED_FOR_CHECK,
						)
					return outcome.result
				},
				{
					response: {
						200: CheckResultResponseSchema,
						409: PermessoErrorSchema,
					},
				},
			)
			.get(PERMESSO_ROUTES.history, async ({ userId }) => {
				return permessoService.getHistory(userId)
			})
			.post(
				PERMESSO_ROUTES.telegramLink,
				async ({ userId, status }) => {
					const outcome = await permessoService.createTelegramLink(userId)
					if (outcome.ok) return outcome.link
					return outcome.reason === PERMESSO_FAILURE_REASONS.noPracticeNumber
						? status(
								'Conflict',
								PERMESSO_ERRORS.PRACTICE_NUMBER_REQUIRED_FOR_TELEGRAM,
							)
						: status(
								'Service Unavailable',
								PERMESSO_ERRORS.TELEGRAM_NOT_CONFIGURED,
							)
				},
				{
					response: {
						200: TelegramLinkResponseSchema,
						409: PermessoErrorSchema,
						503: PermessoErrorSchema,
					},
				},
			)
			.get(PERMESSO_ROUTES.telegramLinkEvents, async function* ({ userId }) {
				const openedAt = performance.now()
				const untrack = trackSseStream('telegram-link')
				logger.info({ stream: 'telegram-link', userId }, 'sse stream opened')
				try {
					for await (const evt of permessoService.streamTelegramLinkEvents(
						userId,
					)) {
						yield sse({
							event: evt.event,
							data: evt.event === 'ping' ? 'waiting' : 'ok',
						})
					}
				} finally {
					untrack()
					logger.info(
						{
							stream: 'telegram-link',
							userId,
							durationMs: Math.round(performance.now() - openedAt),
						},
						'sse stream closed',
					)
				}
			})
			.post(PERMESSO_ROUTES.telegramDisconnect, async ({ userId }) => {
				return permessoService.disconnectTelegram(userId)
			})
			.post(PERMESSO_ROUTES.reset, async ({ userId }) => {
				return permessoService.resetAll(userId)
			}),
	)
