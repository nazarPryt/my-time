import { describe, expect, test } from 'bun:test'
import {
	AXIS_BAND,
	barPath,
	chartGeometry,
	labelAnchor,
	MAX_BAR_WIDTH,
	STUB_HEIGHT,
	TOP_BAND,
} from './chart-geometry'
import type { DailySeries, DayPoint } from './daily-series'

const point = (
	dayOfMonth: number,
	spentMinor: number,
	{ incomeMinor = 0, future = false } = {},
): DayPoint => ({
	day: `2026-11-${String(dayOfMonth).padStart(2, '0')}`,
	dayOfMonth,
	spentMinor,
	incomeMinor,
	future,
})

const series = (days: DayPoint[]): DailySeries => {
	const peak = days.reduce<DayPoint | null>(
		(best, d) => (d.spentMinor > (best?.spentMinor ?? 0) ? d : best),
		null,
	)
	return {
		days,
		maxSpentMinor: peak?.spentMinor ?? 0,
		peakDay: peak?.day ?? null,
	}
}

describe('chartGeometry', () => {
	const days = series([
		point(1, 400),
		point(2, 100, { incomeMinor: 5_000 }),
		point(3, 0),
		point(4, 0, { future: true }),
	])
	const height = 200
	const plot = height - AXIS_BAND - TOP_BAND
	const chart = chartGeometry(400, height, days, 100)

	test('gives each day an equal column with a centred bar', () => {
		expect(chart.bandWidth).toBe(100)
		expect(chart.bars.map((b) => b.cx)).toEqual([50, 150, 250, 350])
		expect(chart.bars[0]?.width).toBe(MAX_BAR_WIDTH)
		expect(chart.bars[0]?.x).toBe(50 - MAX_BAR_WIDTH / 2)
	})

	test('scales bars by the square root, the biggest reaching the top band', () => {
		expect(chart.baseline).toBe(height - AXIS_BAND)
		expect(chart.bars[0]?.height).toBe(plot)
		expect(chart.bars[0]?.y).toBe(TOP_BAND)
		expect(chart.bars[1]?.height).toBe(plot / 2)
	})

	test('draws stubs for days with nothing spent', () => {
		expect(chart.bars.map((b) => b.kind)).toEqual([
			'spent',
			'spent',
			'empty',
			'future',
		])
		expect(chart.bars[2]?.height).toBe(STUB_HEIGHT)
		expect(chart.bars[3]?.height).toBe(STUB_HEIGHT)
	})

	test('puts the income dot above the bar', () => {
		const bar = chart.bars[1]
		expect(bar?.incomeY).toBe((bar?.y ?? 0) - 8)
		expect(chart.bars[0]?.incomeY).toBeNull()
	})

	test('puts the average on the same scale', () => {
		expect(chart.averageY).toBe(chart.baseline - plot / 2)
	})

	test('has no average line when nothing was spent', () => {
		const empty = chartGeometry(400, height, series([point(1, 0)]), 0)
		expect(empty.averageY).toBeNull()
	})

	test('leaves a gap between narrow bars', () => {
		const month = series(
			Array.from({ length: 30 }, (_, i) => point(i + 1, 100)),
		)
		const narrow = chartGeometry(300, height, month, 100)
		expect(narrow.bars[0]?.width).toBeLessThan(narrow.bandWidth - 1)
	})
})

describe('barPath', () => {
	test('rounds the top corners and keeps the foot square', () => {
		expect(
			barPath({
				x: 0,
				y: 10,
				width: 12,
				height: 30,
				cx: 6,
				kind: 'spent',
				incomeY: null,
			}),
		).toBe('M0,40 V14 A4,4 0 0 1 4,10 H8 A4,4 0 0 1 12,14 V40 Z')
	})

	test('shrinks the radius to fit a short bar', () => {
		expect(
			barPath({
				x: 0,
				y: 0,
				width: 12,
				height: 2,
				cx: 6,
				kind: 'empty',
				incomeY: null,
			}),
		).toBe('M0,2 V2 A2,2 0 0 1 2,0 H10 A2,2 0 0 1 12,2 V2 Z')
	})
})

describe('labelAnchor', () => {
	test('keeps labels near the edges inside', () => {
		expect(labelAnchor(10, 400)).toBe('start')
		expect(labelAnchor(200, 400)).toBe('middle')
		expect(labelAnchor(390, 400)).toBe('end')
	})
})
