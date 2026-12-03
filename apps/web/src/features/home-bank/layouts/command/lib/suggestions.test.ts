import { describe, expect, test } from 'bun:test'
import {
	type BankTransactionKind,
	type MoneyLineContext,
	readMoneyLine,
} from '@my-time/contracts'
import {
	lineName,
	rankCategories,
	SUGGESTIONS_MAX,
	suggestionsFor,
	withCategory,
} from './suggestions'

type Category = { id: string; name: string; kind: BankTransactionKind }
type Account = { id: string; name: string; isDefault: boolean }

const cat = (
	id: string,
	name: string,
	kind: BankTransactionKind = 'expense',
) => ({ id, name, kind })
const CATEGORIES: Category[] = [
	cat('salary', 'Salary', 'income'),
	cat('other-in', 'Other', 'income'),
	cat('groceries', 'Groceries'),
	cat('restaurants', 'Restaurants'),
	cat('rent', 'Rent'),
	cat('other-out', 'Other'),
]
const CONTEXT: MoneyLineContext<Category, Account> = {
	categories: CATEGORIES,
	accounts: [{ id: 'card', name: 'Main card', isDefault: true }],
	today: '2026-11-26',
}
const RANKED = rankCategories(CATEGORIES, [
	{ categoryId: 'rent' },
	{ categoryId: 'groceries' },
	{ categoryId: 'groceries' },
	{ categoryId: null },
])

const suggest = (text: string) =>
	suggestionsFor(readMoneyLine(text, CONTEXT), text, RANKED).map((c) => c.id)
const pick = (text: string, id: string) => {
	const category = CATEGORIES.find((c) => c.id === id)
	if (!category) throw new Error(id)
	return withCategory(text, readMoneyLine(text, CONTEXT), category, CONTEXT)
}

describe('rankCategories', () => {
	test('puts the most used first and keeps the order of ties', () => {
		expect(RANKED.map((c) => c.id)).toEqual([
			'groceries',
			'rent',
			'salary',
			'other-in',
			'restaurants',
			'other-out',
		])
	})
})

describe('suggestionsFor', () => {
	test('offers nothing before an amount and a space', () => {
		expect(suggest('')).toEqual([])
		expect(suggest('12')).toEqual([])
		expect(suggest('abc ')).toEqual([])
	})

	test('offers the most used after the amount and a space', () => {
		expect(suggest('12 ')).toEqual(
			RANKED.map((c) => c.id).slice(0, SUGGESTIONS_MAX),
		)
	})

	test('offers only the typed kind', () => {
		expect(suggest('+12 ')).toEqual(['salary', 'other-in'])
	})

	test('offers the categories the word being typed starts, most used first', () => {
		expect(suggest('12 r')).toEqual(['rent', 'restaurants'])
	})

	test('offers the one category first letters complete', () => {
		expect(suggest('12 gro')).toEqual(['groceries'])
	})

	test('closes once the word is done or the whole name is typed', () => {
		expect(suggest('12 r ')).toEqual([])
		expect(suggest('12 groceries')).toEqual([])
		expect(suggest('12 gro cash')).toEqual([])
	})
})

describe('withCategory', () => {
	test('writes the name in for the letters typed', () => {
		expect(pick('12 r', 'restaurants')).toBe('12 restaurants ')
	})

	test('writes the name after the amount', () => {
		expect(pick('12 ', 'rent')).toBe('12 rent ')
	})

	test('adds a "+" when the name would read as the expense', () => {
		expect(pick('12 ', 'other-in')).toBe('+12 other ')
		expect(pick('12 ', 'other-out')).toBe('12 other ')
	})

	test('spells names the way the line reads them', () => {
		expect(lineName('Eating  Out')).toBe('eating out')
	})
})
