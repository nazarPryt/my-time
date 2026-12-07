import type { SessionResponse, TimerSnapshot } from '@my-time/contracts'
import { dayFor } from '@shared/time-zone'
import { differenceInMilliseconds } from 'date-fns'

/** `timeZone` is the account's: it decides when the daily total resets. */
export function buildTimerSnapshot(
	dailyMilliseconds: number,
	active: SessionResponse | null,
	now: Date,
	timeZone: string,
): TimerSnapshot {
	const { start, end } = dayFor(timeZone, now)
	return {
		asOf: now,
		timeZone,
		dayStartedAt: start,
		nextDayAt: end,
		dailyWorkSeconds: dailyMilliseconds / 1000,
		sessionWorkSeconds: active
			? Math.max(0, differenceInMilliseconds(now, active.startedAt)) / 1000
			: 0,
		running: active !== null,
	}
}
