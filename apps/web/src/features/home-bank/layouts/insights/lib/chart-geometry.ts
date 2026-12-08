import { type DailySeries, sqrtScale } from './daily-series'

/** Room under the baseline for the day numbers. */
export const AXIS_BAND = 20
/** Room over the tallest bar for its label. */
export const TOP_BAND = 22
/** Bars never get wider than this, however wide the chart. */
export const MAX_BAR_WIDTH = 24
/** A day with nothing spent still shows a stub on the baseline. */
export const STUB_HEIGHT = 2

export type BarKind = 'spent' | 'empty' | 'future'

export interface Bar {
	x: number
	y: number
	width: number
	height: number
	/** The centre of the day's column. */
	cx: number
	kind: BarKind
	/** Where the income dot sits; null on a day without income. */
	incomeY: number | null
}

export interface ChartGeometry {
	bandWidth: number
	baseline: number
	bars: Bar[]
	/** The average line's height; null without one. */
	averageY: number | null
}

function barKind(spentMinor: number, future: boolean): BarKind {
	if (spentMinor > 0) return 'spent'
	if (future) return 'future'
	return 'empty'
}

/**
 * Where every mark of the spending chart goes in a `width`×`height` box:
 * one column per day, bars on a square-root scale from one baseline.
 */
export function chartGeometry(
	width: number,
	height: number,
	series: DailySeries,
	averageMinor: number | null,
): ChartGeometry {
	const count = series.days.length
	const bandWidth = count > 0 ? width / count : 0
	const gap = Math.max(2, Math.round(bandWidth * 0.25))
	const barWidth = Math.max(1, Math.min(MAX_BAR_WIDTH, bandWidth - gap))
	const baseline = height - AXIS_BAND
	const plotHeight = Math.max(0, baseline - TOP_BAND)
	const max = series.maxSpentMinor

	const bars = series.days.map((point, index): Bar => {
		const kind = barKind(point.spentMinor, point.future)
		const scaled = sqrtScale(point.spentMinor, max, plotHeight)
		const barHeight = kind === 'spent' ? Math.max(3, scaled) : STUB_HEIGHT
		const cx = index * bandWidth + bandWidth / 2
		const y = baseline - barHeight
		return {
			x: cx - barWidth / 2,
			y,
			width: barWidth,
			height: barHeight,
			cx,
			kind,
			incomeY: point.incomeMinor > 0 ? y - 8 : null,
		}
	})

	return {
		bandWidth,
		baseline,
		bars,
		averageY:
			averageMinor && max > 0
				? baseline - sqrtScale(averageMinor, max, plotHeight)
				: null,
	}
}

/** An SVG path for a bar with 4px rounded corners on top and a square foot on the baseline. */
export function barPath({ x, y, width, height }: Bar): string {
	const r = Math.min(4, width / 2, height)
	return [
		`M${x},${y + height}`,
		`V${y + r}`,
		`A${r},${r} 0 0 1 ${x + r},${y}`,
		`H${x + width - r}`,
		`A${r},${r} 0 0 1 ${x + width},${y + r}`,
		`V${y + height}`,
		'Z',
	].join(' ')
}

/** Keeps an edge label inside the chart: anchored to the bar's side near either end. */
export function labelAnchor(
	cx: number,
	width: number,
): 'start' | 'middle' | 'end' {
	if (cx < 24) return 'start'
	if (cx > width - 24) return 'end'
	return 'middle'
}
