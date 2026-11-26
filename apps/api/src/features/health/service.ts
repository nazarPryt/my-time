import { logger } from '@shared/logger'
import { healthRepository } from './repository'

const DATABASE_TIMEOUT_MS = 2000

export const healthService = {
	/** A hung query counts as down, so a stuck database fails the healthcheck. */
	isDatabaseUp: async (): Promise<boolean> => {
		let timer: ReturnType<typeof setTimeout> | undefined
		try {
			await Promise.race([
				healthRepository.pingDatabase(),
				new Promise((_, reject) => {
					timer = setTimeout(
						() => reject(new Error('database health check timed out')),
						DATABASE_TIMEOUT_MS,
					)
				}),
			])
			return true
		} catch (error) {
			logger.error({ err: error }, 'health check failed')
			return false
		} finally {
			clearTimeout(timer)
		}
	},
}
