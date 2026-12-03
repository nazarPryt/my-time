import { describe, expect, test } from 'bun:test'
import type { BankTransaction, Currency } from '@my-time/contracts'
import { axisDays, dailySeries, sqrtScale } from './daily-series'

const currencyOf = new Map<string, Currency>([
	['eur', 'EUR'],
	['uah', 'UAH'],
])

const entry = (
	occurredOn: string,
	kind: BankTransaction['kind'],
	amountMinor: number,
	accountId = 'eur',
) => ({ occurredOn, kind, amountMinor, accountId }) as BankTransaction

describe('dailySeries', () => {
	test('has one point per day of the month', () => {
		const { days } = dailySeries('2026-11', '2026-11-26', [], currencyOf, 'EUR')
		expect(days).toHaveLength(30)
		expect(days[0]).toEqual({
			day: '2026-11-01',
			dayOfMonth: 1,
			spentMinor: 0,
			incomeMinor: 0,
			future: false,
		})
		expect(days.at(-1)?.day).toBe('2026-11-30')
		expect(
			dailySeries('2028-02', '2026-11-26', [], currencyOf, 'EUR').days,
		).toHaveLength(29)
	})

	test('adds spending and income per day in the currency', () => {
		const { days } = dailySeries(
			'2026-11',
			'2026-11-26',
			[
				entry('2026-11-24', 'expense', 1_250),
				entry('2026-11-24', 'expense', 6_200),
				entry('2026-11-24', 'income', 60_000),
				entry('2026-11-24', 'expense', 32_000, 'uah'),
				entry('2026-11-25', 'income', 210_000),
				entry('2026-10-31', 'expense', 999),
			],
			currencyOf,
			'EUR',
		)
		const byDay = Object.fromEntries(days.map((d) => [d.dayOfMonth, d]))
		expect(byDay[24]).toMatchObject({ spentMinor: 7_450, incomeMinor: 60_000 })
		expect(byDay[25]).toMatchObject({ spentMinor: 0, incomeMinor: 210_000 })
		expect(days.reduce((sum, d) => sum + d.spentMinor, 0)).toBe(7_450)
	})

	test('marks the days after today as future', () => {
		const { days } = dailySeries('2026-11', '2026-11-26', [], currencyOf, 'EUR')
		expect(days.filter((d) => d.future).map((d) => d.dayOfMonth)).toEqual([
			27, 28, 29, 30,
		])
		expect(
			dailySeries('2026-10', '2026-11-26', [], currencyOf, 'EUR').days.some(
				(d) => d.future,
			),
		).toBe(false)
		expect(
			dailySeries('2026-12', '2026-11-26', [], currencyOf, 'EUR').days.every(
				(d) => d.future,
			),
		).toBe(true)
	})

	test('finds the first day with the most spent', () => {
		const series = dailySeries(
			'2026-11',
			'2026-11-26',
			[
				entry('2026-11-03', 'expense', 500),
				entry('2026-11-23', 'expense', 120_000),
				entry('2026-11-24', 'expense', 120_000),
			],
			currencyOf,
			'EUR',
		)
		expect(series.maxSpentMinor).toBe(120_000)
		expect(series.peakDay).toBe('2026-11-23')
	})

	test('has no peak when nothing was spent', () => {
		const series = dailySeries(
			'2026-11',
			'2026-11-26',
			[entry('2026-11-25', 'income', 210_000)],
			currencyOf,
			'EUR',
		)
		expect(series.maxSpentMinor).toBe(0)
		expect(series.peakDay).toBeNull()
	})
})

describe('sqrtScale', () => {
	test('maps 0 to 0 and the max to the full height', () => {
		expect(sqrtScale(0, 400, 100)).toBe(0)
		expect(sqrtScale(400, 400, 100)).toBe(100)
	})

	test('grows with the square root', () => {
		expect(sqrtScale(100, 400, 100)).toBe(50)
		expect(sqrtScale(25, 400, 100)).toBe(25)
	})

	test('is 0 with nothing to scale against', () => {
		expect(sqrtScale(100, 0, 100)).toBe(0)
	})
})

describe('axisDays', () => {
	test('names the weeks and the last day', () => {
		expect(axisDays(30)).toEqual([1, 8, 15, 22, 30])
		expect(axisDays(31)).toEqual([1, 8, 15, 22, 31])
		expect(axisDays(28)).toEqual([1, 8, 15, 22, 28])
	})
})
