import type { SessionResponse, TodaySummaryResponse } from '@my-time/contracts'
import { dayFor } from '@shared/time-zone'
import { computeTodayStats } from './helpers'
import { mergedWorkMilliseconds } from './helpers/merged-work'
import { buildTimerSnapshot } from './timer-snapshot'

export function buildTodaySummary(
	sessions: SessionResponse[],
	now: Date,
	timeZone: string,
): TodaySummaryResponse {
	const { start } = dayFor(timeZone, now)
	const active =
		sessions.find((session) => !session.endedAt && !session.abandonedAt) ?? null
	const milliseconds = mergedWorkMilliseconds(sessions, start, now)
	return {
		sessions,
		...computeTodayStats(sessions, start, now),
		timer: buildTimerSnapshot(milliseconds, active, now, timeZone),
	}
}
