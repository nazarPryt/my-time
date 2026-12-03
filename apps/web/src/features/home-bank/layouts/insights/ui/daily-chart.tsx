import type { Currency } from '@my-time/contracts'
import { type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { formatDay } from '../../../lib/month'
import {
	AXIS_BAND,
	type Bar,
	type BarKind,
	barPath,
	chartGeometry,
	labelAnchor,
} from '../lib/chart-geometry'
import { axisDays, type DailySeries, type DayPoint } from '../lib/daily-series'
import { formatRoundMoney } from '../lib/money-parts'
import { useElementSize } from '../model/use-element-size'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { ChartTooltip } from './chart-tooltip'

interface Props {
	series: DailySeries
	averageMinor: number | null
	currency: Currency
	selectedDay: string | null
	onToggleDay: (day: string) => void
}

const BAR_FILL: Record<BarKind, string> = {
	spent: 'fill-chart-2/55',
	empty: 'fill-muted-foreground/25',
	future: 'fill-muted-foreground/10',
}

/** Arrow keys move along the days; null for any other key. */
function nextIndex(key: string, index: number, count: number): number | null {
	if (key === 'ArrowRight' || key === 'ArrowUp')
		return Math.min(count - 1, index + 1)
	if (key === 'ArrowLeft' || key === 'ArrowDown') return Math.max(0, index - 1)
	if (key === 'Home') return 0
	if (key === 'End') return count - 1
	return null
}

/** The day Tab lands on: the chosen one, else the last that has happened. */
function restingIndex(days: DayPoint[], selectedDay: string | null): number {
	const selected = days.findIndex((d) => d.day === selectedDay)
	if (selected !== -1) return selected
	const firstFuture = days.findIndex((d) => d.future)
	if (firstFuture === -1) return days.length - 1
	return Math.max(0, firstFuture - 1)
}

function dayLabel(point: DayPoint, currency: Currency): string {
	const parts = [
		`${formatDay(point.day)}: spent ${formatMoney(point.spentMinor, currency)}`,
	]
	if (point.incomeMinor > 0)
		parts.push(`income ${formatMoney(point.incomeMinor, currency)}`)
	return parts.join(', ')
}

/**
 * One bar per day on a square-root scale, the daily average as a dashed
 * line and a dot on days money came in. Sized to its box; choosing a day
 * filters the list.
 */
export function DailyChart({
	series,
	averageMinor,
	currency,
	selectedDay,
	onToggleDay,
}: Props) {
	const box = useElementSize<HTMLDivElement>()

	const [hovered, setHovered] = useState<number | null>(null)
	const [focused, setFocused] = useState<number | null>(null)

	const buttons = useRef<(HTMLButtonElement | null)[]>([])

	const { width, height } = box
	const { days, peakDay, maxSpentMinor } = series
	const chart = chartGeometry(width, height, series, averageMinor)
	const peakIndex = days.findIndex((d) => d.day === peakDay)
	const peak = chart.bars[peakIndex]
	const tabbable = focused ?? restingIndex(days, selectedDay)
	const shown = hovered === null ? null : days[hovered]
	const shownBar = hovered === null ? null : chart.bars[hovered]

	function onKeyDown(event: KeyboardEvent, index: number) {
		const next = nextIndex(event.key, index, days.length)
		if (next === null) return
		event.preventDefault()
		setFocused(next)
		buttons.current[next]?.focus()
	}

	return (
		<div
			ref={box.ref}
			data-testid={I.chart}
			className="relative min-h-[200px] flex-1 sm:min-h-[220px]"
		>
			{width > 0 && (
				// biome-ignore lint/a11y/noSvgWithoutTitle: decorative; each day is a labelled button over it
				<svg
					aria-hidden
					width={width}
					height={height}
					viewBox={`0 0 ${width} ${height}`}
					className="absolute inset-0 overflow-visible"
				>
					{chart.bars.map((bar, index) => (
						<path
							key={days[index]?.day}
							d={barPath(bar)}
							className={cn(
								'transition-[fill] duration-100',
								index === hovered || days[index]?.day === selectedDay
									? 'fill-chart-2'
									: BAR_FILL[bar.kind],
							)}
						/>
					))}
					{chart.bars.map((bar, index) =>
						bar.incomeY === null ? null : (
							<circle
								key={days[index]?.day}
								cx={bar.cx}
								cy={bar.incomeY}
								r={4}
								className="fill-green-500 stroke-card"
								strokeWidth={2}
							/>
						),
					)}
					{chart.averageY !== null && averageMinor !== null && (
						<AverageLine
							y={chart.averageY}
							width={width}
							label={`${formatRoundMoney(averageMinor, currency)} / day`}
						/>
					)}
					{peak && maxSpentMinor > 0 && (
						<PeakLabel
							bar={peak}
							width={width}
							label={formatRoundMoney(maxSpentMinor, currency)}
						/>
					)}
					{axisDays(days.length).map((day) => (
						<text
							key={day}
							x={(day - 0.5) * chart.bandWidth}
							y={height - 5}
							textAnchor="middle"
							className="fill-muted-foreground text-[11px] tabular-nums"
						>
							{day}
						</text>
					))}
				</svg>
			)}

			{width > 0 && maxSpentMinor === 0 && (
				<p className="absolute inset-x-0 top-1/3 text-center text-sm text-muted-foreground">
					Nothing spent yet
				</p>
			)}

			{width > 0 &&
				days.map((point, index) => (
					<button
						key={point.day}
						ref={(element) => {
							buttons.current[index] = element
						}}
						type="button"
						data-testid={I.chartDay(point.day)}
						tabIndex={index === tabbable ? 0 : -1}
						aria-pressed={point.day === selectedDay}
						aria-label={dayLabel(point, currency)}
						onClick={() => onToggleDay(point.day)}
						onKeyDown={(event) => onKeyDown(event, index)}
						onPointerEnter={() => setHovered(index)}
						onPointerLeave={() => setHovered(null)}
						onFocus={() => {
							setFocused(index)
							setHovered(index)
						}}
						onBlur={() => {
							setFocused(null)
							setHovered(null)
						}}
						className="absolute top-0 cursor-pointer rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
						style={{
							left: index * chart.bandWidth,
							width: chart.bandWidth,
							height: chart.baseline + AXIS_BAND / 2,
						}}
					/>
				))}

			{shown && shownBar && (
				<ChartTooltip
					point={shown}
					currency={currency}
					x={shownBar.cx}
					y={shownBar.incomeY ?? shownBar.y}
					width={width}
				/>
			)}
		</div>
	)
}

function AverageLine({
	y,
	width,
	label,
}: {
	y: number
	width: number
	label: string
}) {
	// Under the line when it runs close to the top.
	const labelY = y < 18 ? y + 14 : y - 6

	return (
		<g data-testid={I.chartAverage}>
			<line
				x1={0}
				x2={width}
				y1={y}
				y2={y}
				strokeWidth={1.5}
				strokeDasharray="4 4"
				className="stroke-amber-500"
			/>
			<text
				x={width}
				y={labelY}
				textAnchor="end"
				strokeWidth={4}
				className="fill-muted-foreground stroke-card text-[11px] font-medium [paint-order:stroke]"
			>
				{label}
			</text>
		</g>
	)
}

function PeakLabel({
	bar,
	width,
	label,
}: {
	bar: Bar
	width: number
	label: string
}) {
	const anchor = labelAnchor(bar.cx, width)
	const x = { start: bar.x, middle: bar.cx, end: bar.x + bar.width }[anchor]
	const top = bar.incomeY === null ? bar.y : bar.incomeY - 4

	return (
		<text
			x={x}
			y={top - 6}
			textAnchor={anchor}
			strokeWidth={4}
			className="fill-foreground stroke-card text-[11px] font-semibold [paint-order:stroke]"
		>
			{label}
		</text>
	)
}
