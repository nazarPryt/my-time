import { describe, expect, test } from 'bun:test'
import {
	currentMonth,
	dayBefore,
	formatDay,
	formatMonth,
	monthOf,
	shiftMonth,
	todayIso,
} from './month'

describe('month helpers', () => {
	test('currentMonth and todayIso use the account timezone, not the device one', () => {
		const now = new Date('2026-11-30T23:30:00Z')
		expect(currentMonth('UTC', now)).toBe('2026-11')
		expect(todayIso('UTC', now)).toBe('2026-11-30')
		expect(currentMonth('Europe/Rome', now)).toBe('2026-12')
		expect(todayIso('Europe/Rome', now)).toBe('2026-12-01')
	})

	test('dayBefore counts calendar days, across a DST change', () => {
		expect(dayBefore('2026-03-30')).toBe('2026-03-29')
		expect(dayBefore('2027-01-01')).toBe('2026-12-31')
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
