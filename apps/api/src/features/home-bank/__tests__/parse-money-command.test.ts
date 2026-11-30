import { describe, expect, it } from 'bun:test'
import {
	type MoneyCommandProblem,
	parseMoneyCommand,
} from '../lib/parse-money-command'

const CATEGORIES = [
	{ id: 'eating', name: 'Eating' },
	{ id: 'eating-out', name: 'Eating out' },
	{ id: 'groceries', name: 'Groceries' },
]
const ACCOUNTS = [
	{ id: 'card', name: 'Main card', isDefault: true },
	{ id: 'cash', name: 'Cash', isDefault: false },
	{ id: 'out-card', name: 'Out  card', isDefault: false },
]

const parse = (text: string) => parseMoneyCommand(text, CATEGORIES, ACCOUNTS)

describe('parseMoneyCommand', () => {
	it('uses the default account when none is named', () => {
		expect(parse('12.50 groceries')).toEqual({
			ok: true,
			amountMinor: 1250,
			categoryId: 'groceries',
			accountId: 'card',
		})
	})

	it('matches names case-insensitively, with spaces, longest category first', () => {
		expect(parse('8,5 EATING OUT main card')).toEqual({
			ok: true,
			amountMinor: 850,
			categoryId: 'eating-out',
			accountId: 'card',
		})
		expect(parse('3 eating cash')).toMatchObject({
			categoryId: 'eating',
			accountId: 'cash',
		})
	})

	it('ignores extra spaces in typed and saved names', () => {
		expect(parse('  5   eating   out   main   card ')).toMatchObject({
			categoryId: 'eating-out',
			accountId: 'card',
		})
		expect(parse('5 groceries out card')).toMatchObject({
			accountId: 'out-card',
		})
	})

	it('falls back to a shorter category when only it leaves a known account', () => {
		expect(parse('5 eating out card')).toMatchObject({
			categoryId: 'eating',
			accountId: 'out-card',
		})
	})

	it.each<[string, MoneyCommandProblem]>([
		['', 'usage'],
		['12', 'usage'],
		['abc groceries', 'amount'],
		['0 groceries', 'amount'],
		['-5 groceries', 'amount'],
		['12 rent', 'category'],
		['12 groceriesx', 'category'],
		['12 groceries savings', 'account'],
	])('rejects %p as %p', (text, problem) => {
		expect(parse(text)).toEqual({ ok: false, problem })
	})
})
