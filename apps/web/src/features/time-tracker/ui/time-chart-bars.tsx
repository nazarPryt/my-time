import { format, parseISO } from 'date-fns'
import {
	Bar,
	BarChart,
	CartesianGrid,
	Rectangle,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts'
import type { TimeChartEntry } from '../model/types'
import { TIME_TRACKER_TEST_IDS as TT } from '../test-ids'
import { formatDuration } from './format-chart-duration'

export interface TimeChartBarsProps {
	data: TimeChartEntry[]
	todayDate: string | null
	yTicks: number[]
	topTick: number
}

function barStyle(isToday: boolean, hours: number) {
	if (isToday) return { fill: 'var(--primary)', opacity: 1 }
	if (hours > 0) return { fill: 'hsl(214 80% 56%)', opacity: 0.75 }
	return { fill: 'var(--muted-foreground)', opacity: 0.2 }
}

export function TimeChartBars({
	data,
	todayDate,
	yTicks,
	topTick,
}: TimeChartBarsProps) {
	return (
		<ResponsiveContainer width="100%" height={160}>
			<BarChart data={data} barCategoryGap="20%">
				<CartesianGrid
					vertical={false}
					strokeDasharray="3 3"
					stroke="var(--border)"
				/>
				<XAxis
					dataKey="date"
					tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
					axisLine={false}
					tickLine={false}
					interval="preserveStartEnd"
					minTickGap={12}
					tickFormatter={(v: string) => format(parseISO(v), 'd')}
				/>
				<YAxis
					tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
					axisLine={false}
					tickLine={false}
					width={28}
					ticks={yTicks}
					domain={[0, topTick]}
					tickFormatter={(v: number) => (v === 0 ? '0' : `${v}h`)}
				/>
				<Tooltip
					cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
					content={({ active, payload }) => {
						if (!active || !payload?.length) return null
						const entry = payload[0].payload as TimeChartEntry
						return (
							<div
								data-testid={TT.chartTooltip}
								className="rounded-lg border border-border bg-card px-3 py-2 shadow-md text-xs"
							>
								<p className="font-semibold text-foreground">{entry.label}</p>
								<p className="text-muted-foreground">
									{entry.totalWorkSeconds > 0
										? formatDuration(entry.totalWorkSeconds)
										: 'No sessions'}
								</p>
							</div>
						)
					}}
				/>
				<Bar
					dataKey="hours"
					// biome-ignore lint/suspicious/noExplicitAny: recharts spreads data keys into shape props but doesn't type them
					shape={(props: any) => {
						const { date, hours } = props as TimeChartEntry
						return (
							<Rectangle
								data-testid={TT.chartBar}
								{...props}
								{...barStyle(date === todayDate, hours)}
								radius={[3, 3, 0, 0]}
							/>
						)
					}}
				/>
			</BarChart>
		</ResponsiveContainer>
	)
}
