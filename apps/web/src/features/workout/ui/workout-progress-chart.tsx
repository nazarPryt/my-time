import { inTimeZone } from '@my-time/client-features/time-zone'
import { format } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { ChartSkeleton } from '@/shared/ui/chart-skeleton'
import { Skeleton } from '@/shared/ui/skeleton'
import { useWorkoutProgress } from '../model/use-workout-progress'
import { WORKOUT_TEST_IDS } from '../test-ids'
import {
	WorkoutChartBars,
	type WorkoutChartBarsProps,
} from './workout-chart-bars'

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

export function WorkoutProgressChart() {
	const timeZone = useAccountTimeZone()
	const { data, loading, goalReps, cursor, prevMonth, nextMonth } =
		useWorkoutProgress()

	const now = inTimeZone(new Date(), timeZone)
	const monthLabel = format(cursor, 'MMMM yyyy')
	const isCurrentMonth =
		cursor.getFullYear() === now.getFullYear() &&
		cursor.getMonth() === now.getMonth()
	const todayDay = isCurrentMonth ? String(now.getDate()) : null

	const totalReps = data.reduce((sum, d) => sum + d.total, 0)
	const goalDays =
		goalReps > 0 ? data.filter((d) => d.total >= goalReps).length : 0

	return (
		<div
			data-testid={WORKOUT_TEST_IDS.progressChart}
			className="rounded-xl border border-border bg-card p-5"
		>
			{/* Header */}
			<div className="flex items-start justify-between mb-4">
				<div>
					<p className="text-xs font-medium tracking-wide uppercase text-muted-foreground/70">
						Push-ups
					</p>
					<p
						data-testid={WORKOUT_TEST_IDS.chartMonthLabel}
						className="text-sm font-semibold text-foreground mt-0.5"
					>
						{monthLabel}
					</p>
					{loading && <Skeleton className="h-3 w-40 mt-2" />}
					{!loading && totalReps > 0 && (
						<p className="text-xs text-muted-foreground mt-1">
							{totalReps} reps · goal hit {goalDays} of {data.length} days
						</p>
					)}
				</div>
				<div className="flex items-center gap-1">
					<button
						data-testid={WORKOUT_TEST_IDS.prevMonthBtn}
						type="button"
						onClick={prevMonth}
						className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
					>
						<ChevronLeft size={16} />
					</button>
					<button
						data-testid={WORKOUT_TEST_IDS.nextMonthBtn}
						type="button"
						onClick={nextMonth}
						disabled={isCurrentMonth}
						className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
					>
						<ChevronRight size={16} />
					</button>
				</div>
			</div>

			{/* Chart */}
			<div className="h-40">
				<ChartBody
					loading={loading}
					empty={totalReps === 0}
					monthLabel={monthLabel}
					data={data}
					goalReps={goalReps}
					todayDay={todayDay}
				/>
			</div>

			{/* Legend */}
			<div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-muted-foreground">
				<span className="flex items-center gap-1.5">
					<span className="inline-block w-2.5 h-2.5 rounded-sm bg-primary" />
					Today
				</span>
				<span className="flex items-center gap-1.5">
					<span
						className="inline-block w-2.5 h-2.5 rounded-sm"
						style={{ background: 'hsl(142 71% 45%)' }}
					/>
					Goal reached
				</span>
				<span className="flex items-center gap-1.5">
					<span
						className="inline-block w-3 border-t border-dashed"
						style={{ borderColor: 'hsl(142 71% 45%)' }}
					/>
					Goal: {goalReps} reps
				</span>
			</div>
		</div>
	)
}
