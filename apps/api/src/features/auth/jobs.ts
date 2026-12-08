import { scheduleJob } from '@shared/jobs'
import {
	PURGE_REFRESH_TOKENS_CRON,
	PURGE_REFRESH_TOKENS_JOB,
} from './constants'
import { refreshTokenRepository } from './repository'

export function scheduleAuthJobs() {
	scheduleJob(PURGE_REFRESH_TOKENS_JOB, PURGE_REFRESH_TOKENS_CRON, async () => {
		await refreshTokenRepository.deleteExpired()
		return undefined
	})
}
