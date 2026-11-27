import type { DailySummary, WeeklySummaryResponse } from '@my-time/contracts'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useEffect } from 'react'
import { timeTrackerKeys } from '../api/keys'
import { timeTrackerQueries } from '../api/queries'
import { useTimeTrackerStore } from './store'
import type { TimeChartEntry } from './types'

function toChartEntry(day: DailySummary): TimeChartEntry {
	return {
		date: format(day.date, 'yyyy-MM-dd'),
		label: format(day.date, 'MMM d'),
		hours: +(day.totalWorkSeconds / 3600).toFixed(2),
		totalWorkSeconds: day.totalWorkSeconds,
	}
}

/** Oldest day first, today last. */
function toChart(weekly: WeeklySummaryResponse): TimeChartEntry[] {
	return [...weekly.days].reverse().map(toChartEntry)
}

/** The last 30 days; a failed first read shows as empty, a failed reload keeps the last days. */
export function useWeeklyProgress() {
	const weekly = useQuery({ ...timeTrackerQueries.weekly(), select: toChart })
	return { data: weekly.data ?? [], loading: weekly.isPending }
}

/** Each new summary of today means the 30 days changed too, so the chart reloads next time it shows. */
export function useWeeklyFollowsSummary(): void {
	const queryClient = useQueryClient()
	useEffect(
		() =>
			useTimeTrackerStore.subscribe((state, previous) => {
				if (state.todaySummary && state.todaySummary !== previous.todaySummary)
					void queryClient.invalidateQueries({
						queryKey: timeTrackerKeys.weekly,
					})
			}),
		[queryClient],
	)
}
