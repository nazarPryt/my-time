import { type CalendarDay, dayFor } from '@shared/time-zone'
import { isBefore, max, min } from 'date-fns'
import { isCompletedWork } from '../is-completed-work'
import { mergedWorkMilliseconds } from '../merged-work'
import type { DayStats, SessionLike } from '../types'

interface DayWork {
	day: CalendarDay
	sessions: SessionLike[]
	sessionsCompleted: number
}

function addSessionDays(
	byDay: Map<string, DayWork>,
	session: SessionLike,
	timeZone: string,
	start?: Date,
	end?: Date,
): void {
	if (!isCompletedWork(session) || !session.endedAt) return
	const from = max([session.startedAt, start ?? session.startedAt])
	const until = min([session.endedAt, end ?? session.endedAt])
	for (
		let day = dayFor(timeZone, from);
		isBefore(day.start, until);
		day = dayFor(timeZone, day.end)
	) {
		const previous = byDay.get(day.date) ?? {
			day,
			sessions: [],
			sessionsCompleted: 0,
		}
		byDay.set(day.date, {
			day,
			sessions: [...previous.sessions, session],
			sessionsCompleted: previous.sessionsCompleted + 1,
		})
	}
}

/** Completed sessions contribute to every day (in `timeZone`) they overlap. */
export function groupCompletedWorkByDay(
	sessions: SessionLike[],
	timeZone: string,
	start?: Date,
	end?: Date,
): Map<string, DayStats> {
	const byDay = new Map<string, DayWork>()
	for (const session of sessions)
		addSessionDays(byDay, session, timeZone, start, end)
	return new Map(
		Array.from(byDay, ([date, { day, sessions, sessionsCompleted }]) => [
			date,
			{
				totalWorkSeconds: Math.floor(
					mergedWorkMilliseconds(
						sessions,
						max([day.start, start ?? day.start]),
						min([day.end, end ?? day.end]),
					) / 1000,
				),
				sessionsCompleted,
			},
		]),
	)
}
