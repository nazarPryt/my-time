import { describe, expect, it } from 'bun:test'
import {
	dueInLabel,
	formatDueDay,
	formatShortDay,
	monthlyCostLabel,
	scheduleLabel,
	unitName,
} from './subscription-labels'

describe('scheduleLabel', () => {
	it.each([
		['month', 1, 'Every month'],
		['month', 3, 'Every 3 months'],
		['week', 2, 'Every 2 weeks'],
		['year', 1, 'Every year'],
		['day', 28, 'Every 28 days'],
	] as const)('%p × %p is %p', (unit, every, label) => {
		expect(scheduleLabel(unit, every)).toBe(label)
	})
})

describe('unitName', () => {
	it('is singular only for 1', () => {
		expect(unitName('month', 1)).toBe('month')
		expect(unitName('month', 2)).toBe('months')
	})
})

describe('monthlyCostLabel', () => {
	it('is null without active subscriptions', () => {
		expect(monthlyCostLabel([])).toBeNull()
	})

	it('lists one total per currency', () => {
		const label = monthlyCostLabel([
			{ currency: 'EUR', amountMinor: 2500 },
			{ currency: 'USD', amountMinor: 333 },
		])
		expect(label).toStartWith('≈ ')
		expect(label).toContain(' + ')
		expect(label).toEndWith(' / month')
	})
})

describe('formatDueDay', () => {
	it('shows day, month and year', () => {
		expect(formatDueDay('2027-01-03')).toBe('3 Jan 2027')
	})
})

describe('dueInLabel', () => {
	it.each([
		[0, 'Today'],
		[1, 'Tomorrow'],
		[6, 'In 6 days'],
	])('%p days is %p', (days, label) => {
		expect(dueInLabel(days)).toBe(label)
	})
})

describe('formatShortDay', () => {
	it('shows day and month', () => {
		expect(formatShortDay('2027-01-03')).toBe('3 Jan')
	})
})
