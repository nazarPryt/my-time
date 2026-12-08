import { inTimeZone } from '@my-time/client-features/time-zone'
import type { ProgressResponse } from '@my-time/contracts'
import { useQuery } from '@tanstack/react-query'
import { addMonths, getMonth, getYear } from 'date-fns'
import { useState } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { workoutQueries } from '../api/queries'
import { DEFAULT_GOAL_REPS, EXERCISE_TYPE } from './constants'

export type ChartEntry = { day: string; total: number; date: string }

function toChart(progress: ProgressResponse) {
	return {
		entries: progress.days.map(
			(d): ChartEntry => ({
				date: d.date,
				total: d.total,
				day: String(Number.parseInt(d.date.split('-')[2], 10)),
			}),
		),
		goalReps: progress.goal.targetReps,
	}
}

/**
 * One month of daily totals; the arrows move a month at a time. The cursor
 * reads its month in the account's timezone.
 */
export function useWorkoutProgress() {
	const timeZone = useAccountTimeZone()

	const [cursor, setCursor] = useState(() => inTimeZone(new Date(), timeZone))

	const progress = useQuery({
		...workoutQueries.progress(
			EXERCISE_TYPE,
			getYear(cursor),
			getMonth(cursor) + 1,
		),
		select: toChart,
	})

	return {
		data: progress.data?.entries ?? [],
		goalReps: progress.data?.goalReps ?? DEFAULT_GOAL_REPS,
		loading: progress.isPending,
		cursor,
		prevMonth: () => setCursor((c) => addMonths(c, -1)),
		nextMonth: () => setCursor((c) => addMonths(c, 1)),
	}
}
