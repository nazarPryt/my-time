import {
	StartSessionRequestSchema,
	TIME_TRACKER_ROUTES,
} from '@my-time/contracts'
import { authMacro } from '@shared/auth-macro'
import { Elysia } from 'elysia'
import { offlineSessionsPlugin } from './offline-routes'
import { timeTrackerService } from './service'
import { createSessionStream } from './session-events'

function streamClient(headers: Headers): 'web' | 'desktop' | undefined {
	if (headers.get('X-My-Time-Client') === 'web') return 'web'
	if (headers.get('user-agent')?.startsWith('my-time-desktop/'))
		return 'desktop'
	return undefined
}

export const timeTrackerPlugin = new Elysia({
	prefix: TIME_TRACKER_ROUTES.prefix,
})
	.use(authMacro)
	.use(offlineSessionsPlugin)
	.guard({ auth: true }, (app) =>
		app
			.get(
				TIME_TRACKER_ROUTES.events,
				async ({ userId, tokenExpiresAt, request, status, server }) => {
					if (
						typeof tokenExpiresAt !== 'number' ||
						!Number.isFinite(tokenExpiresAt)
					)
						return status('Unauthorized', 'A token with an expiry is required')
					// Bun's default idle timeout is shorter than our heartbeat interval.
					server?.timeout(request, 60)
					return createSessionStream(
						userId,
						request.signal,
						tokenExpiresAt * 1000,
						streamClient(request.headers),
					)
				},
			)
			.get(TIME_TRACKER_ROUTES.active, async ({ userId }) => {
				return timeTrackerService.getActive(userId)
			})
			.get(TIME_TRACKER_ROUTES.timer, ({ userId }) =>
				timeTrackerService.getTimer(userId),
			)
			.get(TIME_TRACKER_ROUTES.today, async ({ userId }) => {
				return timeTrackerService.getToday(userId)
			})
			.get(TIME_TRACKER_ROUTES.weekly, async ({ userId }) => {
				return timeTrackerService.getWeeklySummary(userId)
			})
			.post(
				TIME_TRACKER_ROUTES.start,
				async ({ userId, body }) => {
					return timeTrackerService.startSession(userId, body.type)
				},
				{ body: StartSessionRequestSchema },
			)
			.patch(TIME_TRACKER_ROUTES.endById, async ({ userId, params }) => {
				return timeTrackerService.endSession(userId, params.id)
			})
			.delete(
				TIME_TRACKER_ROUTES.deleteById,
				async ({ userId, params, status }) => {
					const session = await timeTrackerService.abandonSession(
						userId,
						params.id,
					)
					if (!session) {
						return status('Not Found', {
							message: 'Session not found or already ended',
						})
					}
					return session
				},
			),
	)
