import { inTimeZone, todayIn } from '@my-time/client-features/time-zone'
import { format } from 'date-fns'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { ChartSkeleton } from '@/shared/ui/chart-skeleton'
import { Skeleton } from '@/shared/ui/skeleton'
import { chargeColor } from '../lib/charge-color'
import { buildMonthCalendar, type CalendarWeek } from '../lib/month-calendar'
import { useWorkoutProgress } from '../model/use-workout-progress'
import { WORKOUT_TEST_IDS } from '../test-ids'
import { type ProgressView, ProgressViewToggle } from './progress-view-toggle'
import { WorkoutCalendar } from './workout-calendar'
import { WorkoutCalendarSkeleton } from './workout-calendar-skeleton'
import {
	WorkoutChartBars,
	type WorkoutChartBarsProps,
} from './workout-chart-bars'

const GOAL_GREEN = 'hsl(142 71% 45%)'

interface ChartBodyProps extends WorkoutChartBarsProps {
	loading: boolean
	empty: boolean
	monthLabel: string
}

function ChartBody({ loading, empty, monthLabel, ...bars }: ChartBodyProps) {
	if (loading) {
		return (
			<ChartSkeleton
				label="Loading push-ups…"
				data-testid={WORKOUT_TEST_IDS.chartLoading}
			/>
		)
	}

	if (empty) {
		return (
			<div className="h-full flex items-center justify-center">
				<span className="text-xs text-muted-foreground">
					No push-ups logged in {monthLabel}
				</span>
			</div>
		)
	}

	return <WorkoutChartBars {...bars} />
}

interface ProgressBodyProps extends ChartBodyProps {
	view: ProgressView
	weeks: CalendarWeek[]
}

function ProgressBody({ view, weeks, ...chart }: ProgressBodyProps) {
	if (view === 'calendar' && chart.loading) return <WorkoutCalendarSkeleton />
	if (view === 'calendar') {
		return <WorkoutCalendar weeks={weeks} monthLabel={chart.monthLabel} />
	}

	return (
		<div className="h-40">
			<ChartBody {...chart} />
		</div>
	)
}

/** The calendar's colors from no push-ups to the goal, as one bar. */
function ChargeScale({ goalReps }: { goalReps: number }) {
	const stops = [0, 0.25, 0.5, 0.75, 1]
		.map((p) => chargeColor(p, 0.8))
		.join(', ')
	return (
		<span className="flex items-center gap-1.5">
			<span>0</span>
			<span
				className="inline-block h-2.5 w-24 rounded-sm"
				style={{ background: `linear-gradient(to right, ${stops})` }}
			/>
			<span
				aria-hidden
				className="ml-1 grid h-4 w-5 place-items-center overflow-hidden rounded-sm border border-green-500/60 bg-green-500/40"
			>
				<Check
					className="h-4 w-auto text-green-700/50 dark:text-green-300/70"
					strokeWidth={3.5}
				/>
			</span>
			<span>Goal: {goalReps} reps</span>
		</span>
	)
}

function ProgressLegend({
	view,
	goalReps,
}: {
	view: ProgressView
	goalReps: number
}) {
	if (view === 'calendar') {
		return (
			<>
				<span className="flex items-center gap-1.5">
					<span className="inline-block w-2.5 h-2.5 rounded-sm ring-2 ring-inset ring-primary" />
					Today
				</span>
				<ChargeScale goalReps={goalReps} />
			</>
		)
	}

	return (
		<>
			<span className="flex items-center gap-1.5">
				<span className="inline-block w-2.5 h-2.5 rounded-sm bg-primary" />
				Today
			</span>
			<span className="flex items-center gap-1.5">
				<span
					className="inline-block w-2.5 h-2.5 rounded-sm"
					style={{ background: GOAL_GREEN }}
				/>
				Goal reached
			</span>
			<span className="flex items-center gap-1.5">
				<span
					className="inline-block w-3 border-t border-dashed"
					style={{ borderColor: GOAL_GREEN }}
				/>
				Goal: {goalReps} reps
			</span>
		</>
	)
}

export function WorkoutProgressChart() {
	const timeZone = useAccountTimeZone()
	const { data, loading, goalReps, cursor, prevMonth, nextMonth } =
		useWorkoutProgress()

	const [view, setView] = useState<ProgressView>('chart')

	const now = inTimeZone(new Date(), timeZone)
	const monthLabel = format(cursor, 'MMMM yyyy')
	const isCurrentMonth =
		cursor.getFullYear() === now.getFullYear() &&
		cursor.getMonth() === now.getMonth()
	const todayDay = isCurrentMonth ? String(now.getDate()) : null

	const totalReps = data.reduce((sum, d) => sum + d.total, 0)
	const goalDays =
		goalReps > 0 ? data.filter((d) => d.total >= goalReps).length : 0

	const weeks = buildMonthCalendar({
		month: format(cursor, 'yyyy-MM'),
		days: data,
		goalReps,
		today: todayIn(timeZone),
	})

	return (
		<div
			data-testid={WORKOUT_TEST_IDS.progressChart}
			className="rounded-xl border border-border bg-card p-5"
		>
			{/* Header */}
			<div className="flex items-start justify-between gap-3 mb-4">
				<div className="min-w-0">
					<p className="text-xs font-medium tracking-wide uppercase text-muted-foreground/70">
						Push-ups
					</p>
					<div className="flex items-center gap-1 mt-0.5 -ml-1.5">
						<button
							data-testid={WORKOUT_TEST_IDS.prevMonthBtn}
							type="button"
							aria-label="Previous month"
							onClick={prevMonth}
							className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
						>
							<ChevronLeft size={16} aria-hidden />
						</button>
						<p
							data-testid={WORKOUT_TEST_IDS.chartMonthLabel}
							className="text-sm font-semibold text-foreground whitespace-nowrap"
						>
							{monthLabel}
						</p>
						<button
							data-testid={WORKOUT_TEST_IDS.nextMonthBtn}
							type="button"
							aria-label="Next month"
							onClick={nextMonth}
							disabled={isCurrentMonth}
							className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
						>
							<ChevronRight size={16} aria-hidden />
						</button>
					</div>
					{loading && <Skeleton className="h-3 w-40 mt-1" />}
					{!loading && totalReps > 0 && (
						<p className="text-xs text-muted-foreground mt-0.5">
							{totalReps} reps · goal hit {goalDays} of {data.length} days
						</p>
					)}
				</div>
				<ProgressViewToggle value={view} onChange={setView} />
			</div>

			<ProgressBody
				view={view}
				weeks={weeks}
				loading={loading}
				empty={totalReps === 0}
				monthLabel={monthLabel}
				data={data}
				goalReps={goalReps}
				todayDay={todayDay}
			/>

			{/* Legend */}
			<div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
				<ProgressLegend view={view} goalReps={goalReps} />
			</div>
		</div>
	)
}
