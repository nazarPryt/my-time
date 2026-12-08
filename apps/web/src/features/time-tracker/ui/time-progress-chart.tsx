import { ChartSkeleton } from '@/shared/ui/chart-skeleton'
import { Skeleton } from '@/shared/ui/skeleton'
import { useWeeklyProgress } from '../model/use-weekly-progress'
import { TIME_TRACKER_TEST_IDS as TT } from '../test-ids'
import { formatDuration } from './format-chart-duration'
import { TimeChartBars, type TimeChartBarsProps } from './time-chart-bars'

interface ChartBodyProps extends TimeChartBarsProps {
	loading: boolean
	empty: boolean
}

function ChartBody({ loading, empty, ...bars }: ChartBodyProps) {
	if (loading) {
		return (
			<ChartSkeleton label="Loading work time…" data-testid={TT.chartLoading} />
		)
	}

	if (empty) {
		return (
			<div className="h-full flex items-center justify-center">
				<span
					data-testid={TT.chartEmpty}
					className="text-xs text-muted-foreground"
				>
					No sessions in the last 30 days
				</span>
			</div>
		)
	}

	return <TimeChartBars {...bars} />
}

export function TimeProgressChart() {
	const { data, loading } = useWeeklyProgress()

	const todayDate = data.at(-1)?.date ?? null

	const totalSeconds = data.reduce((sum, d) => sum + d.totalWorkSeconds, 0)
	const activeDays = data.filter((d) => d.totalWorkSeconds > 0).length

	const maxHours = Math.max(...data.map((d) => d.hours), 0)
	const topTick = Math.ceil(maxHours) || 1
	const yTicks = Array.from({ length: topTick + 1 }, (_, i) => i)

	return (
		<div
			data-testid={TT.progressChart}
			className="rounded-xl border border-border bg-card p-5"
		>
			<div className="mb-4">
				<p className="text-xs font-medium tracking-wide uppercase text-muted-foreground/70">
					Work time
				</p>
				<p className="text-sm font-semibold text-foreground mt-0.5">
					Last 30 days
				</p>
				{loading && <Skeleton className="h-3 w-36 mt-2" />}
				{!loading && totalSeconds > 0 && (
					<p
						data-testid={TT.chartSummary}
						className="text-xs text-muted-foreground mt-1"
					>
						{formatDuration(totalSeconds)} total · {activeDays} active{' '}
						{activeDays === 1 ? 'day' : 'days'}
					</p>
				)}
			</div>

			<div className="h-40">
				<ChartBody
					loading={loading}
					empty={totalSeconds === 0}
					data={data}
					todayDate={todayDate}
					yTicks={yTicks}
					topTick={topTick}
				/>
			</div>

			<div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
				<span className="flex items-center gap-1.5">
					<span className="inline-block w-2.5 h-2.5 rounded-sm bg-primary" />
					Today
				</span>
				<span className="flex items-center gap-1.5">
					<span
						className="inline-block w-2.5 h-2.5 rounded-sm"
						style={{ background: 'hsl(214 80% 56%)' }}
					/>
					Work sessions
				</span>
			</div>
		</div>
	)
}
