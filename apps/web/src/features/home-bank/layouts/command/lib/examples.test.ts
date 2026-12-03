import { describe, expect, test } from 'bun:test'
import type { BankTransactionKind } from '@my-time/contracts'
import { buildExamples } from './examples'

const cat = (
	id: string,
	name: string,
	kind: BankTransactionKind = 'expense',
) => ({ id, name, kind })
const ACCOUNTS = [
	{ id: 'card', name: 'Main card', isDefault: true },
	{ id: 'cash', name: 'Cash', isDefault: false },
]
const today = '2026-11-26'

describe('buildExamples', () => {
	test('uses the user’s most used categories and another account', () => {
		const ranked = [
			cat('g', 'Groceries'),
			cat('s', 'Salary', 'income'),
			cat('r', 'Restaurants'),
			cat('t', 'Transport'),
		]
		expect(
			buildExamples(ranked, { categories: ranked, accounts: ACCOUNTS, today }),
		).toEqual([
			'12.50 groceries',
			'62 restaurants yesterday dinner',
			'+2450 salary',
			'9.80 trans cash',
		])
	})

	test('leaves out what the user has no category or account for', () => {
		const ranked = [cat('g', 'Groceries')]
		const accounts = [ACCOUNTS[0]!]
		expect(
			buildExamples(ranked, { categories: ranked, accounts, today }),
		).toEqual(['12.50 groceries', '62 groceries yesterday dinner'])
	})

	test('has none without categories', () => {
		expect(
			buildExamples([], { categories: [], accounts: ACCOUNTS, today }),
		).toEqual([])
	})
})
