import {
	Bar,
	BarChart,
	CartesianGrid,
	Rectangle,
	ReferenceLine,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts'
import type { ChartEntry } from '../model/use-workout-progress'

export interface WorkoutChartBarsProps {
	data: ChartEntry[]
	goalReps: number
	todayDay: string | null
}

function barStyle(isToday: boolean, total: number, goalReps: number) {
	const opacity = total > 0 ? 0.75 : 0.2
	if (isToday) return { fill: 'var(--primary)', opacity: 1 }
	if (total >= goalReps) return { fill: 'hsl(142 71% 45%)', opacity }
	return { fill: 'var(--muted-foreground)', opacity }
}

export function WorkoutChartBars({
	data,
	goalReps,
	todayDay,
}: WorkoutChartBarsProps) {
	return (
		<ResponsiveContainer width="100%" height={160}>
			<BarChart data={data} barCategoryGap="20%">
				<CartesianGrid
					vertical={false}
					strokeDasharray="3 3"
					stroke="var(--border)"
				/>
				<XAxis
					dataKey="day"
					tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
					axisLine={false}
					tickLine={false}
					interval="preserveStartEnd"
					minTickGap={12}
				/>
				<YAxis
					tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
					axisLine={false}
					tickLine={false}
					width={30}
					domain={[0, (dataMax: number) => Math.max(dataMax, goalReps)]}
				/>
				{goalReps > 0 && (
					<ReferenceLine
						y={goalReps}
						stroke="hsl(142 71% 45%)"
						strokeDasharray="4 4"
						strokeOpacity={0.8}
					/>
				)}
				<Tooltip
					cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
					content={({ active, payload }) => {
						if (!active || !payload?.length) return null
						const entry = payload[0].payload as ChartEntry
						return (
							<div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md text-xs">
								<p className="font-semibold text-foreground">{entry.date}</p>
								<p className="text-muted-foreground">
									{entry.total} reps
									{entry.total >= goalReps && (
										<span className="ml-1 text-green-500">✓ goal</span>
									)}
								</p>
							</div>
						)
					}}
				/>
				<Bar
					dataKey="total"
					// biome-ignore lint/suspicious/noExplicitAny: recharts spreads data keys into shape props but doesn't type them
					shape={(props: any) => {
						const { day, total } = props as ChartEntry
						return (
							<Rectangle
								{...props}
								{...barStyle(day === todayDay, total, goalReps)}
								radius={[3, 3, 0, 0]}
							/>
						)
					}}
				/>
			</BarChart>
		</ResponsiveContainer>
	)
}
