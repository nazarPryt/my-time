import { describe, expect, test } from 'bun:test'
import type { BankCategory, BankTransaction } from '@my-time/contracts'
import { rankCategories } from './rank-categories'

const categories: BankCategory[] = [
	{ id: 'salary', name: 'Salary', kind: 'income' },
	{ id: 'groceries', name: 'Groceries', kind: 'expense' },
	{ id: 'rent', name: 'Rent', kind: 'expense' },
	{ id: 'transport', name: 'Transport', kind: 'expense' },
]

const used = (categoryId: string | null) => ({ categoryId }) as BankTransaction

describe('rankCategories', () => {
	test('lists only the kind asked for, in their order when unused', () => {
		expect(rankCategories(categories, 'expense', []).map((c) => c.id)).toEqual([
			'groceries',
			'rent',
			'transport',
		])
		expect(rankCategories(categories, 'income', []).map((c) => c.id)).toEqual([
			'salary',
		])
	})

	test('puts the most used first and keeps ties in order', () => {
		const transactions = [
			used('transport'),
			used('rent'),
			used('transport'),
			used('rent'),
			used(null),
			used('salary'),
		]
		expect(
			rankCategories(categories, 'expense', transactions).map((c) => c.id),
		).toEqual(['rent', 'transport', 'groceries'])
	})

	test('does not change the list it was given', () => {
		const copy = [...categories]
		rankCategories(categories, 'expense', [used('transport')])
		expect(categories).toEqual(copy)
	})
})
