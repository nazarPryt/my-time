import { describe, expect, test } from 'bun:test'
import { buildMonthCalendar } from './month-calendar'

const DECEMBER = {
	month: '2026-12',
	days: [
		{ date: '2026-12-01', total: 120 },
		{ date: '2026-12-02', total: 40 },
		{ date: '2026-12-07', total: 100 },
	],
	goalReps: 100,
	today: '2026-12-07',
}

describe('buildMonthCalendar', () => {
	test('lays the month out in Monday-to-Sunday weeks', () => {
		const weeks = buildMonthCalendar(DECEMBER)

		// December 2026 starts on a Tuesday and ends on a Thursday.
		expect(weeks).toHaveLength(5)
		expect(weeks.every((week) => week.length === 7)).toBe(true)
		expect(weeks[0][0]).toBeNull()
		expect(weeks[0][1]?.date).toBe('2026-12-01')
		expect(weeks[4][3]?.date).toBe('2026-12-31')
		expect(weeks[4].slice(4)).toEqual([null, null, null])
	})

	test('has no empty cells when the month starts on a Monday', () => {
		const weeks = buildMonthCalendar({ ...DECEMBER, month: '2026-06' })

		expect(weeks[0][0]?.date).toBe('2026-06-01')
		expect(weeks[0][0]?.dayOfMonth).toBe(1)
	})

	test('gives each day its total and whether it reached the goal', () => {
		const days = buildMonthCalendar(DECEMBER)
			.flat()
			.filter((day) => day !== null)

		const first = days.find((d) => d.date === '2026-12-01')
		const second = days.find((d) => d.date === '2026-12-02')
		const third = days.find((d) => d.date === '2026-12-03')
		expect(first).toMatchObject({ total: 120, goalReached: true, progress: 1 })
		expect(second).toMatchObject({
			total: 40,
			goalReached: false,
			progress: 0.4,
		})
		expect(third).toMatchObject({ total: 0, goalReached: false, progress: 0 })
	})

	test('marks today and the days after it', () => {
		const days = buildMonthCalendar(DECEMBER)
			.flat()
			.filter((day) => day !== null)

		const today = days.find((d) => d.today)
		expect(today?.date).toBe('2026-12-07')
		expect(today?.goalReached).toBe(true)
		expect(days.filter((d) => d.future).map((d) => d.dayOfMonth)).toEqual(
			Array.from({ length: 24 }, (_, i) => i + 8),
		)
	})

	test('a past month has no today and no future days', () => {
		const days = buildMonthCalendar({ ...DECEMBER, month: '2026-11' })
			.flat()
			.filter((day) => day !== null)

		expect(days).toHaveLength(30)
		expect(days.some((d) => d.today || d.future)).toBe(false)
	})
})
