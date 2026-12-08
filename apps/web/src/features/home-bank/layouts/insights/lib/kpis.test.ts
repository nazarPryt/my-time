import { describe, expect, test } from 'bun:test'
import type {
	BankMonthSummary,
	BankTransaction,
	Currency,
} from '@my-time/contracts'
import {
	changePercent,
	daysCounted,
	incomeCount,
	monthCurrencies,
	perDayMinor,
	spentShareOfIncome,
	totalsIn,
} from './kpis'

const summary = (
	...totals: [Currency, number, number][]
): BankMonthSummary => ({
	month: '2026-11',
	totals: totals.map(([currency, incomeMinor, expenseMinor]) => ({
		currency,
		incomeMinor,
		expenseMinor,
		netMinor: incomeMinor - expenseMinor,
	})),
})

describe('totalsIn', () => {
	test('picks the currency’s row', () => {
		expect(totalsIn(summary(['EUR', 100, 40], ['UAH', 0, 9]), 'UAH')).toEqual({
			currency: 'UAH',
			incomeMinor: 0,
			expenseMinor: 9,
			netMinor: -9,
		})
	})

	test('is all zeros without a summary or a row', () => {
		const zeros = {
			currency: 'EUR',
			incomeMinor: 0,
			expenseMinor: 0,
			netMinor: 0,
		}
		expect(totalsIn(null, 'EUR')).toEqual(zeros)
		expect(totalsIn(summary(['UAH', 5, 5]), 'EUR')).toEqual(zeros)
	})
})

describe('monthCurrencies', () => {
	test('lists the currencies that moved, the preferred one first', () => {
		expect(
			monthCurrencies(summary(['UAH', 0, 30], ['EUR', 100, 0]), 'EUR'),
		).toEqual(['EUR', 'UAH'])
	})

	test('leaves out a currency with nothing in or out', () => {
		expect(
			monthCurrencies(summary(['EUR', 100, 0], ['UAH', 0, 0]), 'EUR'),
		).toEqual(['EUR'])
	})

	test('shows only what moved when the preferred one is quiet', () => {
		expect(
			monthCurrencies(summary(['EUR', 0, 0], ['UAH', 0, 30]), 'EUR'),
		).toEqual(['UAH'])
	})

	test('falls back to the preferred currency in a quiet month', () => {
		expect(monthCurrencies(summary(['EUR', 0, 0]), 'EUR')).toEqual(['EUR'])
		expect(monthCurrencies(null, 'UAH')).toEqual(['UAH'])
	})
})

describe('daysCounted', () => {
	test('counts up to today in this month', () => {
		expect(daysCounted('2026-11', '2026-11-26')).toBe(26)
		expect(daysCounted('2026-11', '2026-11-01')).toBe(1)
	})

	test('counts every day of a past month', () => {
		expect(daysCounted('2026-10', '2026-11-26')).toBe(31)
		expect(daysCounted('2026-02', '2026-11-26')).toBe(28)
		expect(daysCounted('2024-02', '2026-11-26')).toBe(29)
	})

	test('counts nothing in a month still to come', () => {
		expect(daysCounted('2026-12', '2026-11-26')).toBe(0)
	})
})

describe('perDayMinor', () => {
	test('divides and rounds to a minor unit', () => {
		expect(perDayMinor(185_209, 26)).toBe(7_123)
		expect(perDayMinor(100, 3)).toBe(33)
	})

	test('is null with no days to divide by', () => {
		expect(perDayMinor(5_000, 0)).toBeNull()
	})
})

describe('changePercent', () => {
	test('is the whole-percent change', () => {
		expect(changePercent(185_209, 171_220)).toBe(8)
		expect(changePercent(50, 100)).toBe(-50)
		expect(changePercent(100, 100)).toBe(0)
	})

	test('is null when there was nothing before', () => {
		expect(changePercent(100, 0)).toBeNull()
	})
})

describe('spentShareOfIncome', () => {
	test('is spent over income, in whole percent', () => {
		expect(
			spentShareOfIncome(totalsIn(summary(['EUR', 310_000, 185_209]), 'EUR')),
		).toBe(60)
		expect(
			spentShareOfIncome(totalsIn(summary(['EUR', 100, 150]), 'EUR')),
		).toBe(150)
	})

	test('is null without income', () => {
		expect(
			spentShareOfIncome(totalsIn(summary(['EUR', 0, 150]), 'EUR')),
		).toBeNull()
	})
})

describe('incomeCount', () => {
	const currencyOf = new Map<string, Currency>([
		['eur', 'EUR'],
		['uah', 'UAH'],
	])
	const entry = (kind: BankTransaction['kind'], accountId: string) =>
		({ kind, accountId }) as BankTransaction

	test('counts income on accounts in the currency', () => {
		expect(
			incomeCount(
				[
					entry('income', 'eur'),
					entry('income', 'eur'),
					entry('expense', 'eur'),
					entry('income', 'uah'),
					entry('income', 'gone'),
				],
				currencyOf,
				'EUR',
			),
		).toBe(2)
	})
})
