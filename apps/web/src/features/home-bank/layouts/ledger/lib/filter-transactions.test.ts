import { describe, expect, test } from 'bun:test'
import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { filterTransactions } from './filter-transactions'

const accounts = [
	{ id: 'card', name: 'Main card' },
	{ id: 'cash', name: 'Cash' },
] as BankAccount[]
const categories: BankCategory[] = [
	{ id: 'groceries', name: 'Groceries', kind: 'expense' },
	{ id: 'salary', name: 'Salary', kind: 'income' },
]

const tx = (
	id: string,
	fields: Partial<BankTransaction> = {},
): BankTransaction => ({
	id,
	accountId: 'card',
	categoryId: 'groceries',
	kind: 'expense',
	amountMinor: 100,
	occurredOn: '2026-11-24',
	note: null,
	source: 'web',
	createdAt: '2026-11-24T09:00:00.000Z',
	...fields,
})

const SHOP = tx('shop', { note: 'Esselunga' })
const PAY = tx('pay', { kind: 'income', categoryId: 'salary' })
const BUS = tx('bus', { accountId: 'cash', categoryId: null, note: 'bus' })
const ALL = [SHOP, PAY, BUS]

const ids = (list: BankTransaction[]) => list.map((t) => t.id)
const run = (query: string, kind: 'all' | 'income' | 'expense' = 'all') =>
	ids(filterTransactions(ALL, { query, kind }, { accounts, categories }))

describe('filterTransactions', () => {
	test('an empty filter keeps everything in order', () => {
		expect(run('')).toEqual(['shop', 'pay', 'bus'])
		expect(run('   ')).toEqual(['shop', 'pay', 'bus'])
	})

	test('finds the note, the category and the account, ignoring case', () => {
		expect(run('esse')).toEqual(['shop'])
		expect(run('SALARY')).toEqual(['pay'])
		expect(run('cash')).toEqual(['bus'])
		expect(run('main')).toEqual(['shop', 'pay'])
	})

	test('every word has to match', () => {
		expect(run('groceries main')).toEqual(['shop'])
		expect(run('groceries cash')).toEqual([])
	})

	test('keeps only the chosen kind', () => {
		expect(run('', 'income')).toEqual(['pay'])
		expect(run('', 'expense')).toEqual(['shop', 'bus'])
		expect(run('main', 'expense')).toEqual(['shop'])
	})
})
