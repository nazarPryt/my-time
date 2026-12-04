import { describe, expect, it } from 'bun:test'
import type { BankSubscriptionUnit } from '@my-time/contracts'
import {
	daysBetween,
	isDueSoon,
	monthlyCost,
	occurrenceOn,
	upcomingOn,
} from '../lib/subscription-schedule'

function occurrences(
	anchorOn: string,
	unit: BankSubscriptionUnit,
	every: number,
	count: number,
) {
	return Array.from({ length: count }, (_, k) =>
		occurrenceOn(anchorOn, { unit, every }, k),
	)
}

describe('occurrenceOn', () => {
	it('uses the last day of a shorter month, counted from the anchor', () => {
		expect(occurrences('2027-01-31', 'month', 1, 4)).toEqual([
			'2027-01-31',
			'2027-02-28',
			'2027-03-31',
			'2027-04-30',
		])
	})

	it('keeps day 31 when charging every 2 months', () => {
		expect(occurrences('2027-01-31', 'month', 2, 6)).toEqual([
			'2027-01-31',
			'2027-03-31',
			'2027-05-31',
			'2027-07-31',
			'2027-09-30',
			'2027-11-30',
		])
	})

	it('charges a 29 February bill on 28 Feb, and on 29 Feb again in leap years', () => {
		expect(occurrences('2028-02-29', 'year', 1, 5)).toEqual([
			'2028-02-29',
			'2029-02-28',
			'2030-02-28',
			'2031-02-28',
			'2032-02-29',
		])
	})

	it('counts days and weeks', () => {
		expect(occurrences('2026-12-30', 'day', 28, 3)).toEqual([
			'2026-12-30',
			'2027-01-27',
			'2027-02-24',
		])
		expect(occurrences('2026-12-30', 'week', 4, 2)).toEqual([
			'2026-12-30',
			'2027-01-27',
		])
	})

	it('crosses daylight-saving changes without moving a day', () => {
		expect(occurrences('2027-03-27', 'day', 1, 3)).toEqual([
			'2027-03-27',
			'2027-03-28',
			'2027-03-29',
		])
	})
})

describe('monthlyCost', () => {
	it.each<[BankSubscriptionUnit, number, number, number]>([
		['month', 1, 1000, 1000],
		['month', 3, 3000, 1000],
		['year', 1, 12_000, 1000],
		['year', 2, 24_000, 1000],
		['week', 1, 700, (700 * 365.25) / 7 / 12],
		['day', 30, 1000, (1000 * 365.25) / 30 / 12],
	])('every %p %p of %p cents is %p a month', (unit, every, amount, cost) => {
		expect(monthlyCost(amount, { unit, every })).toBeCloseTo(cost, 9)
	})
})

describe('isDueSoon', () => {
	it('covers today and the next 7 days', () => {
		expect(isDueSoon('2026-12-04', '2026-12-04')).toBe(true)
		expect(isDueSoon('2026-12-11', '2026-12-04')).toBe(true)
		expect(isDueSoon('2026-12-12', '2026-12-04')).toBe(false)
	})
})

describe('upcomingOn', () => {
	it('lists charges from the next one up to the limit date', () => {
		expect(
			upcomingOn(
				'2027-01-31',
				{ unit: 'month', every: 1 },
				1,
				'2027-04-30',
				60,
			),
		).toEqual(['2027-02-28', '2027-03-31', '2027-04-30'])
	})

	it('stops at the maximum count', () => {
		expect(
			upcomingOn('2027-01-01', { unit: 'day', every: 1 }, 0, '2028-01-01', 3),
		).toEqual(['2027-01-01', '2027-01-02', '2027-01-03'])
	})
})

describe('daysBetween', () => {
	it('counts calendar days, 0 for today', () => {
		expect(daysBetween('2026-12-04', '2026-12-04')).toBe(0)
		expect(daysBetween('2026-12-04', '2027-01-03')).toBe(30)
	})
})
