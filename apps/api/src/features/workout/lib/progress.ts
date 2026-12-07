import type { ProgressDay } from '@my-time/contracts'
import { dateKey } from '@shared/time-zone'
import { format, getDaysInMonth } from 'date-fns'
import type { WorkoutProgressSet } from '../types'

/** Reps per "yyyy-MM-dd" day in the account's timezone. */
export function sumRepsByDay(sets: WorkoutProgressSet[], timeZone: string) {
	const totals = new Map<string, number>()
	for (const s of sets) {
		const day = dateKey(s.createdAt, timeZone)
		totals.set(day, (totals.get(day) ?? 0) + s.reps)
	}
	return totals
}

/** Every day of the month; dates only, so the server's timezone plays no part. */
export function buildMonthDays(
	year: number,
	month: number,
	totals: Map<string, number>,
): ProgressDay[] {
	const firstDay = new Date(year, month - 1, 1)
	return Array.from({ length: getDaysInMonth(firstDay) }, (_, i) => {
		const date = format(new Date(year, month - 1, i + 1), 'yyyy-MM-dd')
		return { date, total: totals.get(date) ?? 0 }
	})
}
