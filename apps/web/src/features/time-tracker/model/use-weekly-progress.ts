import { inTimeZone } from '@my-time/client-features/time-zone'
import type { DailySummary, WeeklySummaryResponse } from '@my-time/contracts'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useAccountTimeZone } from '@/shared/lib/account'
import { timeTrackerQueries } from '../api/queries'
import type { TimeChartEntry } from './types'

/** `day.date` is the start of the day in the account's timezone. */
function toChartEntry(day: DailySummary, timeZone: string): TimeChartEntry {
	const start = inTimeZone(day.date, timeZone)
	return {
		date: format(start, 'yyyy-MM-dd'),
		label: format(start, 'MMM d'),
		hours: +(day.totalWorkSeconds / 3600).toFixed(2),
		totalWorkSeconds: day.totalWorkSeconds,
	}
}

/** Oldest day first, today last. */
function toChart(
	weekly: WeeklySummaryResponse,
	timeZone: string,
): TimeChartEntry[] {
	return [...weekly.days].reverse().map((day) => toChartEntry(day, timeZone))
}

/** The last 30 days; a failed first read shows as empty, a failed reload keeps the last days. */
export function useWeeklyProgress() {
	const timeZone = useAccountTimeZone()
	const weekly = useQuery({
		...timeTrackerQueries.weekly(),
		select: (summary) => toChart(summary, timeZone),
	})

	return { data: weekly.data ?? [], loading: weekly.isPending }
}
