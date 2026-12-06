import type { DailySummary } from '@my-time/contracts'
import type { CalendarDay } from '@shared/time-zone'
import type { DayStats } from '../types'

const EMPTY_DAY_STATS: DayStats = { totalWorkSeconds: 0, sessionsCompleted: 0 }

/** One summary per day, in the order given; `date` is the day's start. */
export function buildDayRange(
	days: CalendarDay[],
	byDay: Map<string, DayStats>,
): DailySummary[] {
	return days.map((day) => ({
		date: day.start,
		...(byDay.get(day.date) ?? EMPTY_DAY_STATS),
	}))
}
