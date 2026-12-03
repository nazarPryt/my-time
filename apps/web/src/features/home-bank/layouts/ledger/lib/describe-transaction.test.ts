import { describe, expect, test } from 'bun:test'
import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { formatSignedMoney } from '../../../lib/format-money'
import { describeTransaction } from './describe-transaction'

const accounts = [{ id: 'card', currency: 'EUR' }] as BankAccount[]
const categories: BankCategory[] = [
	{ id: 'groceries', name: 'Groceries', kind: 'expense' },
]
const SHOP = {
	accountId: 'card',
	categoryId: 'groceries',
	kind: 'expense',
	amountMinor: 1_250,
} as BankTransaction

describe('describeTransaction', () => {
	test('names the category and the signed amount', () => {
		expect(describeTransaction(SHOP, categories, accounts)).toBe(
			`Groceries ${formatSignedMoney('expense', 1_250, 'EUR')}`,
		)
	})

	test('falls back when the category or account is gone', () => {
		expect(
			describeTransaction({ ...SHOP, categoryId: null }, categories, accounts),
		).toStartWith('transaction ')
		expect(describeTransaction(SHOP, categories, [])).toBe('Groceries')
	})
})
