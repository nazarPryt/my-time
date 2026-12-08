import { API_PREFIX, HOME_BANK_ROUTES } from '@my-time/contracts'
import { API_CONFIG } from '@shared/api-config'
import { logger } from '@shared/logger'
import {
	configureTelegramTransport,
	type TelegramWebhookHandler,
} from '@shared/telegram'
import { Bot, TelegramApiError } from 'node-telegram-bot-api'
import {
	TELEGRAM_API_TIMEOUT_MS,
	TELEGRAM_BOT_NAME,
	TELEGRAM_MAX_RETRY_AFTER_MS,
} from '../constants'
import { bankTelegramLinksRepository } from '../repository'
import { setHomeBankBotUsername } from './bot-identity'
import { registerHomeBankCommands } from './commands'
import { MESSAGES } from './messages'

let bot: Bot | undefined
let webhookHandler: TelegramWebhookHandler | undefined

async function authenticate(client: Bot): Promise<string | undefined> {
	try {
		const me = await client.api.getMe()
		return me.username
	} catch (error) {
		logger.error(
			{ bot: TELEGRAM_BOT_NAME, err: error },
			'failed to authenticate Telegram bot — check HOME_BANK_TELEGRAM_BOT_TOKEN',
		)
		return undefined
	}
}

/** Without a token the bot stays off and the rest of the API runs normally. */
async function start() {
	const token = API_CONFIG.HOME_BANK_TELEGRAM_BOT_TOKEN
	if (!token) {
		logger.info(
			{ bot: TELEGRAM_BOT_NAME },
			'Telegram bot token is not set — bot disabled',
		)
		return
	}

	const client = new Bot(token, {
		timeoutMs: TELEGRAM_API_TIMEOUT_MS,
		maxRetryAfterMs: TELEGRAM_MAX_RETRY_AFTER_MS,
	})
	const username = await authenticate(client)
	if (!username) return

	registerHomeBankCommands(client)
	client.catch((error) => {
		logger.error(
			{ bot: TELEGRAM_BOT_NAME, err: error },
			'Telegram bot update failed',
		)
	})
	const transport = await configureTelegramTransport(client, {
		botName: TELEGRAM_BOT_NAME,
		webhookPath: `${API_PREFIX}${HOME_BANK_ROUTES.prefix}${HOME_BANK_ROUTES.telegramWebhook}`,
		webhookSecret: API_CONFIG.HOME_BANK_TELEGRAM_WEBHOOK_SECRET,
	})
	if (transport.mode === 'disabled') return

	bot = client
	webhookHandler = transport.mode === 'webhook' ? transport.handler : undefined
	setHomeBankBotUsername(username)
}

/** Runs in the background: an optional bot never delays the API from serving. */
export function startHomeBankBot(): void {
	start().catch((error: unknown) => {
		logger.error(
			{ bot: TELEGRAM_BOT_NAME, err: error },
			'Telegram bot failed to start',
		)
	})
}

export async function handleHomeBankWebhook(
	request: Request,
): Promise<Response> {
	if (!webhookHandler)
		return new Response('Telegram webhook not configured', { status: 503 })
	return webhookHandler(request)
}

/** Never throws, so callers can send it without waiting. */
export async function sendHomeBankDisconnectedNotice(
	chatId: string,
): Promise<void> {
	if (!bot) return
	try {
		await bot.api.sendMessage({ chat_id: chatId, text: MESSAGES.disconnected })
	} catch (error) {
		// The chat may have blocked the bot; disconnecting still succeeded.
		logger.warn(
			{ bot: TELEGRAM_BOT_NAME, err: error },
			'failed to send Home Bank Telegram message',
		)
	}
}

/**
 * Sends a plain-text message to a user's linked chat. Never throws. A 403
 * means the user blocked the bot or deleted the chat, which is permanent, so
 * the link is dropped and the app shows Telegram as disconnected.
 */
export async function sendHomeBankMessage(
	userId: string,
	chatId: string,
	text: string,
): Promise<void> {
	if (!bot) return
	try {
		await bot.api.sendMessage({ chat_id: chatId, text })
	} catch (error) {
		if (error instanceof TelegramApiError && error.errorCode === 403) {
			logger.warn(
				{ bot: TELEGRAM_BOT_NAME, userId, chatId },
				'Telegram chat blocked the bot — disconnecting user',
			)
			try {
				await bankTelegramLinksRepository.unlink(userId)
				logger.info({ userId }, 'bank telegram disconnected')
			} catch (unlinkError) {
				logger.error(
					{ bot: TELEGRAM_BOT_NAME, userId, err: unlinkError },
					'failed to disconnect Home Bank Telegram',
				)
			}
			return
		}
		logger.warn(
			{ bot: TELEGRAM_BOT_NAME, userId, err: error },
			'failed to send Home Bank Telegram message',
		)
	}
}
