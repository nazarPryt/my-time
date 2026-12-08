import type { Currency, Month } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { Card } from '@/shared/ui/card'
import { formatMonth } from '../../../lib/month'
import type { DailySeries } from '../lib/daily-series'
import { DailyChart } from './daily-chart'
import { PanelHeader } from './panel-header'

interface Props {
	month: Month
	series: DailySeries
	averageMinor: number | null
	currency: Currency
	selectedDay: string | null
	dimmed: boolean
	onToggleDay: (day: string) => void
}

function Legend() {
	return (
		<ul
			aria-label="Legend"
			className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-muted-foreground"
		>
			<li className="flex items-center gap-1.5">
				<span className="size-2 rounded-[2px] bg-chart-2" />
				Spent
			</li>
			<li className="flex items-center gap-1.5">
				<span className="size-2 rounded-full bg-green-500" />
				Income
			</li>
			<li className="flex items-center gap-1.5">
				<span className="w-3 border-t-[1.5px] border-dashed border-amber-500" />
				Daily average
			</li>
		</ul>
	)
}

/** "Spending by day": the chart, its legend and what it shows for screen readers. */
export function ChartPanel({ month, dimmed, ...chart }: Props) {
	return (
		<Card
			aria-busy={dimmed}
			className={cn(
				'gap-0 rounded-2xl py-0 transition-opacity',
				dimmed && 'opacity-50',
			)}
		>
			<PanelHeader title="Spending by day">
				<Legend />
			</PanelHeader>
			<p className="sr-only">
				What was spent each day of {formatMonth(month)} in {chart.currency}. Bar
				heights use a square-root scale. Choose a day to see only its
				transactions.
			</p>
			<div className="flex flex-1 flex-col px-4 pt-2 pb-4 sm:px-4.5">
				<DailyChart {...chart} />
			</div>
		</Card>
	)
}
