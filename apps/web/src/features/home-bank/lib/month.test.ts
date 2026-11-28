import { describe, expect, test } from 'bun:test'
import {
	currentMonth,
	formatDay,
	formatMonth,
	monthOf,
	shiftMonth,
	todayIso,
} from './month'

describe('month helpers', () => {
	const now = new Date(2026, 10, 26, 23, 30)

	test('currentMonth and todayIso use the local date', () => {
		expect(currentMonth(now)).toBe('2026-11')
		expect(todayIso(now)).toBe('2026-11-26')
	})

	test.each([
		['2026-11', -1, '2026-10'],
		['2026-01', -1, '2025-12'],
		['2026-12', 1, '2027-01'],
		['2026-03', 0, '2026-03'],
	])('shiftMonth(%p, %p) is %p', (month, delta, expected) => {
		expect(shiftMonth(month, delta)).toBe(expected)
	})

	test('formats months and days for display', () => {
		expect(formatMonth('2026-11')).toBe('November 2026')
		expect(formatDay('2026-11-24')).toBe('Tue, 24 Nov')
	})

	test('monthOf takes the month of a day', () => {
		expect(monthOf('2026-02-28')).toBe('2026-02')
	})
})
