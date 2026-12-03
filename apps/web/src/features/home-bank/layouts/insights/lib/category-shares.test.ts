import { describe, expect, test } from 'bun:test'
import type {
	BankCategory,
	BankTransaction,
	Currency,
} from '@my-time/contracts'
import {
	categoryKey,
	categoryShares,
	formatShare,
	UNCATEGORISED,
} from './category-shares'

const rent: BankCategory = { id: 'rent', name: 'Rent', kind: 'expense' }
const food: BankCategory = { id: 'food', name: 'Groceries', kind: 'expense' }
const bus: BankCategory = { id: 'bus', name: 'Transport', kind: 'expense' }
const salary: BankCategory = { id: 'salary', name: 'Salary', kind: 'income' }
const categories = [rent, food, bus, salary]

const currencyOf = new Map<string, Currency>([
	['eur', 'EUR'],
	['uah', 'UAH'],
])

const entry = (
	categoryId: string | null,
	amountMinor: number,
	{
		kind = 'expense',
		accountId = 'eur',
	}: { kind?: BankTransaction['kind']; accountId?: string } = {},
) => ({ categoryId, amountMinor, kind, accountId }) as BankTransaction

describe('categoryShares', () => {
	test('adds up each category, biggest first, with its share and count', () => {
		const rows = categoryShares(
			[
				entry('food', 2_000),
				entry('rent', 120_000),
				entry('food', 3_000),
				entry('bus', 5_000),
			],
			categories,
			currencyOf,
			'EUR',
		)

		expect(rows.map((r) => [r.key, r.minor, r.count])).toEqual([
			['rent', 120_000, 1],
			['food', 5_000, 2],
			['bus', 5_000, 1],
		])
		expect(rows[0]?.category).toBe(rent)
		expect(rows[0]?.share).toBeCloseTo(120_000 / 130_000)
		expect(rows.reduce((sum, r) => sum + r.share, 0)).toBeCloseTo(1)
	})

	test('orders equal amounts by name', () => {
		const rows = categoryShares(
			[entry('bus', 5_000), entry('food', 5_000)],
			categories,
			currencyOf,
			'EUR',
		)
		expect(rows.map((r) => r.category?.name)).toEqual([
			'Groceries',
			'Transport',
		])
	})

	test('counts only expenses in the currency', () => {
		const rows = categoryShares(
			[
				entry('food', 1_000),
				entry('food', 9_000, { accountId: 'uah' }),
				entry('salary', 50_000, { kind: 'income' }),
				entry('food', 7_000, { accountId: 'deleted-account' }),
			],
			categories,
			currencyOf,
			'EUR',
		)
		expect(rows).toEqual([
			{ key: 'food', category: food, minor: 1_000, count: 1, share: 1 },
		])
	})

	test('keeps spending whose category is gone as one row', () => {
		const rows = categoryShares(
			[entry(null, 300), entry('vanished', 100), entry(null, 200)],
			categories,
			currencyOf,
			'EUR',
		)
		expect(rows.map((r) => [r.key, r.category, r.minor])).toEqual([
			[UNCATEGORISED, null, 500],
			['vanished', null, 100],
		])
	})

	test('is empty when nothing was spent', () => {
		expect(categoryShares([], categories, currencyOf, 'EUR')).toEqual([])
	})
})

describe('categoryKey', () => {
	test('is the id, or UNCATEGORISED without one', () => {
		expect(categoryKey(entry('food', 1))).toBe('food')
		expect(categoryKey(entry(null, 1))).toBe(UNCATEGORISED)
	})
})

describe('formatShare', () => {
	test('rounds to a whole percent', () => {
		expect(formatShare(0.648)).toBe('65%')
		expect(formatShare(1)).toBe('100%')
		expect(formatShare(0)).toBe('0%')
	})

	test('shows a sliver as <1%', () => {
		expect(formatShare(0.004)).toBe('<1%')
	})
})
