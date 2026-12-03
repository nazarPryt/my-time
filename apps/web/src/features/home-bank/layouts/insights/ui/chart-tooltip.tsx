import type { Currency } from '@my-time/contracts'
import { formatMoney } from '../../../lib/format-money'
import { formatDay } from '../../../lib/month'
import type { DayPoint } from '../lib/daily-series'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	point: DayPoint
	currency: Currency
	/** The day's column centre and the top of its marks, in the chart's box. */
	x: number
	y: number
	/** The chart's width, to keep the tooltip inside it. */
	width: number
}

const HALF_WIDTH = 64

/** The day's numbers over its bar, on hover or keyboard focus. */
export function ChartTooltip({ point, currency, x, y, width }: Props) {
	const left = Math.min(Math.max(x, HALF_WIDTH), width - HALF_WIDTH)

	return (
		<div
			data-testid={I.chartTooltip}
			aria-hidden
			className="pointer-events-none absolute z-10 min-w-28 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md"
			style={{ left, top: y - 8 }}
		>
			<p className="mb-0.5 text-muted-foreground">{formatDay(point.day)}</p>
			<p className="flex items-center gap-1.5 whitespace-nowrap">
				<span className="h-2.5 w-1 rounded-full bg-chart-2" />
				<b className="font-semibold tabular-nums">
					{formatMoney(point.spentMinor, currency)}
				</b>
				<span className="text-muted-foreground">spent</span>
			</p>
			{point.incomeMinor > 0 && (
				<p className="flex items-center gap-1.5 whitespace-nowrap">
					<span className="size-2 rounded-full bg-green-500" />
					<b className="font-semibold tabular-nums">
						{formatMoney(point.incomeMinor, currency)}
					</b>
					<span className="text-muted-foreground">came in</span>
				</p>
			)}
		</div>
	)
}
