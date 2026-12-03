import { describe, expect, test } from 'bun:test'
import type { BankAccount, BankTransaction, Currency } from '@my-time/contracts'
import {
	buildMonthGrid,
	findDay,
	HEAT_MAX,
	HEAT_MIN,
	heatFor,
	MAX_DOTS,
} from './build-month-grid'

const account = (id: string, currency: BankAccount['currency']) =>
	({ id, currency }) as BankAccount

const ACCOUNTS = [account('eur', 'EUR'), account('uah', 'UAH')]

let seq = 0
const entry = (
	occurredOn: string,
	kind: BankTransaction['kind'],
	amountMinor: number,
	{
		accountId = 'eur',
		categoryId = 'groceries',
	}: { accountId?: string; categoryId?: string | null } = {},
) =>
	({
		id: `t${++seq}`,
		occurredOn,
		kind,
		amountMinor,
		accountId,
		categoryId,
	}) as BankTransaction

function grid(
	month: string,
	transactions: BankTransaction[] = [],
	{
		today = '2026-11-26',
		currency = 'EUR',
	}: { today?: string; currency?: Currency } = {},
) {
	return buildMonthGrid({
		month,
		transactions,
		accounts: ACCOUNTS,
		currency,
		today,
	})
}

const dates = (g: ReturnType<typeof grid>) =>
	g.weeks.flatMap((w) => w.days.map((d) => d.date))

describe('buildMonthGrid: week rows', () => {
	test('runs Monday to Sunday and fills the first and last week from the months around it', () => {
		// 1 November 2026 is a Sunday, the 30th a Monday.
		const g = grid('2026-11')
		expect(g.weeks).toHaveLength(6)
		expect(g.weeks.every((w) => w.days.length === 7)).toBe(true)
		expect(dates(g)[0]).toBe('2026-10-26')
		expect(dates(g).at(-1)).toBe('2026-12-06')

		const [first] = g.weeks
		expect(first?.days.map((d) => d.inMonth)).toEqual([
			false,
			false,
			false,
			false,
			false,
			false,
			true,
		])
		const leading = g.weeks.flatMap((w) => w.days).filter((d) => !d.inMonth)
		expect(leading.map((d) => d.dayOfMonth)).toEqual([
			26, 27, 28, 29, 30, 31, 1, 2, 3, 4, 5, 6,
		])
	})

	test('needs no outside days when the month starts on a Monday and ends on a Sunday', () => {
		// February 2027: Monday the 1st to Sunday the 28th.
		const g = grid('2027-02')
		expect(g.weeks).toHaveLength(4)
		expect(g.weeks.flatMap((w) => w.days).every((d) => d.inMonth)).toBe(true)
		expect(dates(g)[0]).toBe('2027-02-01')
	})

	test('marks today and the days after it', () => {
		const g = grid('2026-11')
		expect(findDay(g, '2026-11-26')?.today).toBe(true)
		expect(findDay(g, '2026-11-26')?.future).toBe(false)
		expect(findDay(g, '2026-11-25')?.future).toBe(false)
		expect(findDay(g, '2026-11-27')?.future).toBe(true)
	})

	test('finds only days of the month itself', () => {
		const g = grid('2026-11')
		expect(findDay(g, '2026-11-01')?.dayOfMonth).toBe(1)
		expect(findDay(g, '2026-10-31')).toBeUndefined()
	})
})

describe('buildMonthGrid: days and weeks', () => {
	test('totals each day per currency and side', () => {
		const g = grid('2026-11', [
			entry('2026-11-24', 'expense', 1_250),
			entry('2026-11-24', 'expense', 750),
			entry('2026-11-24', 'expense', 32_000, { accountId: 'uah' }),
			entry('2026-11-24', 'income', 5_000),
		])
		const day = findDay(g, '2026-11-24')
		expect(day?.transactions).toHaveLength(4)
		expect(day?.spent).toEqual([
			{ currency: 'EUR', minor: 2_000 },
			{ currency: 'UAH', minor: 32_000 },
		])
		expect(day?.income).toEqual([{ currency: 'EUR', minor: 5_000 }])
		expect(day?.spentMinor).toBe(2_000)
	})

	test('counts an entry whose account is gone in no total', () => {
		const g = grid('2026-11', [
			entry('2026-11-24', 'expense', 1_250, { accountId: 'gone' }),
		])
		const day = findDay(g, '2026-11-24')
		expect(day?.transactions).toHaveLength(1)
		expect(day?.spent).toEqual([])
		expect(day?.spentMinor).toBe(0)
	})

	test('sums each week’s spending in the grid’s currency', () => {
		const g = grid('2026-11', [
			entry('2026-11-01', 'expense', 1_500),
			entry('2026-11-02', 'expense', 1_000),
			entry('2026-11-08', 'expense', 500),
			entry('2026-11-08', 'expense', 9_900, { accountId: 'uah' }),
			entry('2026-11-08', 'income', 50_000),
		])
		expect(g.weeks.map((w) => w.spentMinor)).toEqual([1_500, 1_500, 0, 0, 0, 0])

		const inHryvnia = grid(
			'2026-11',
			[
				entry('2026-11-08', 'expense', 500),
				entry('2026-11-08', 'expense', 9_900, { accountId: 'uah' }),
			],
			{ currency: 'UAH' },
		)
		expect(inHryvnia.weeks[1]?.spentMinor).toBe(9_900)
	})

	test('keeps up to three expense categories, each once, in the order seen', () => {
		const g = grid('2026-11', [
			entry('2026-11-10', 'expense', 100, { categoryId: 'a' }),
			entry('2026-11-10', 'income', 100, { categoryId: 'salary' }),
			entry('2026-11-10', 'expense', 100, { categoryId: 'a' }),
			entry('2026-11-10', 'expense', 100, { categoryId: null }),
			entry('2026-11-10', 'expense', 100, { categoryId: 'b' }),
			entry('2026-11-10', 'expense', 100, { categoryId: 'c' }),
		])
		expect(findDay(g, '2026-11-10')?.categoryIds).toEqual(['a', null, 'b'])
		expect(MAX_DOTS).toBe(3)
	})

	test('ignores entries from another month', () => {
		const g = grid('2026-11', [entry('2026-10-31', 'expense', 1_000)])
		expect(
			g.weeks.flatMap((w) => w.days).every((d) => d.transactions.length === 0),
		).toBe(true)
		expect(g.weeks[0]?.spentMinor).toBe(0)
	})
})

describe('buildMonthGrid: days with nothing recorded', () => {
	test('counts the month’s days up to today without an entry', () => {
		const g = grid('2026-11', [
			entry('2026-11-24', 'expense', 1_250),
			entry('2026-11-25', 'income', 210_000),
			entry('2026-11-28', 'expense', 500),
		])
		expect(g.pastDays).toBe(26)
		expect(g.emptyDays).toBe(24)
	})

	test('counts today when it has nothing yet', () => {
		const g = grid('2026-11', [entry('2026-11-25', 'expense', 100)])
		expect(g.emptyDays).toBe(25)
	})

	test('counts every day of a past month', () => {
		const g = grid('2026-10', [entry('2026-10-02', 'expense', 100)])
		expect(g.pastDays).toBe(31)
		expect(g.emptyDays).toBe(30)
	})

	test('counts nothing in a month still ahead', () => {
		const g = grid('2026-12')
		expect(g.pastDays).toBe(0)
		expect(g.emptyDays).toBe(0)
	})
})

describe('heat', () => {
	test('is 0 without spending', () => {
		expect(heatFor(0, 10_000)).toBe(0)
		expect(heatFor(0, 0)).toBe(0)
	})

	test('runs from HEAT_MIN to HEAT_MAX on a square-root scale', () => {
		expect(heatFor(10_000, 10_000)).toBeCloseTo(HEAT_MAX)
		expect(heatFor(2_500, 10_000)).toBeCloseTo(
			HEAT_MIN + (HEAT_MAX - HEAT_MIN) * 0.5,
		)
		expect(heatFor(1, 1_000_000)).toBeGreaterThan(HEAT_MIN)
		expect(heatFor(1, 1_000_000)).toBeLessThan(HEAT_MIN + 0.01)
	})

	test('tints each day against the month’s biggest day in the grid’s currency', () => {
		const g = grid('2026-11', [
			entry('2026-11-23', 'expense', 120_000),
			entry('2026-11-24', 'expense', 30_000),
			entry('2026-11-10', 'expense', 999_999, { accountId: 'uah' }),
			entry('2026-11-25', 'income', 210_000),
		])
		expect(findDay(g, '2026-11-23')?.heat).toBeCloseTo(HEAT_MAX)
		expect(findDay(g, '2026-11-24')?.heat).toBeCloseTo(
			HEAT_MIN + (HEAT_MAX - HEAT_MIN) * 0.5,
		)
		expect(findDay(g, '2026-11-10')?.heat).toBe(0)
		expect(findDay(g, '2026-11-25')?.heat).toBe(0)
	})
})
