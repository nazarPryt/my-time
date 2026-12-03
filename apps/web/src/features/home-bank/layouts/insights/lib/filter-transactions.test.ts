import { describe, expect, test } from 'bun:test'
import type { BankTransaction } from '@my-time/contracts'
import { UNCATEGORISED } from './category-shares'
import { filterTransactions, NO_FILTERS } from './filter-transactions'

const entry = (id: string, categoryId: string | null, occurredOn: string) =>
	({ id, categoryId, occurredOn }) as BankTransaction

const list = [
	entry('a', 'food', '2026-11-24'),
	entry('b', 'rent', '2026-11-24'),
	entry('c', 'food', '2026-11-21'),
	entry('d', null, '2026-11-21'),
]
const ids = (transactions: BankTransaction[]) => transactions.map((t) => t.id)

describe('filterTransactions', () => {
	test('keeps everything without filters', () => {
		expect(ids(filterTransactions(list, NO_FILTERS))).toEqual([
			'a',
			'b',
			'c',
			'd',
		])
	})

	test('keeps one category', () => {
		expect(
			ids(filterTransactions(list, { categoryKey: 'food', day: null })),
		).toEqual(['a', 'c'])
		expect(
			ids(filterTransactions(list, { categoryKey: UNCATEGORISED, day: null })),
		).toEqual(['d'])
	})

	test('keeps one day', () => {
		expect(
			ids(filterTransactions(list, { categoryKey: null, day: '2026-11-21' })),
		).toEqual(['c', 'd'])
	})

	test('combines both', () => {
		expect(
			ids(filterTransactions(list, { categoryKey: 'food', day: '2026-11-24' })),
		).toEqual(['a'])
	})
})
