import { describe, expect, test } from 'bun:test'
import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import {
	accountCurrencies,
	balancesByCurrency,
	flowByCurrency,
	inCurrency,
	moneyFlow,
	ofAccount,
	surelyHasTransactions,
	topSpending,
} from './account-numbers'

function account(
	id: string,
	currency: BankAccount['currency'],
	balanceMinor: number,
	extra: Partial<BankAccount> = {},
): BankAccount {
	return {
		id,
		name: id,
		currency,
		openingBalanceMinor: 0,
		balanceMinor,
		isDefault: false,
		createdAt: '2026-11-01T09:00:00.000Z',
		...extra,
	}
}

const CASH = account('cash', 'EUR', 4_500, { openingBalanceMinor: 5_000 })
const CARD = account('card', 'EUR', 84_320, { isDefault: true })
const MONO = account('mono', 'UAH', 1_000_000)
const ACCOUNTS = [CASH, MONO, CARD]

const FOOD: BankCategory = { id: 'food', name: 'Groceries', kind: 'expense' }
const RENT: BankCategory = { id: 'rent', name: 'Rent', kind: 'expense' }
const BUS: BankCategory = { id: 'bus', name: 'Transport', kind: 'expense' }
const FUN: BankCategory = { id: 'fun', name: 'Film', kind: 'expense' }
const PAY: BankCategory = { id: 'pay', name: 'Salary', kind: 'income' }
const CATEGORIES = [FOOD, RENT, BUS, FUN, PAY]

let next = 0
function tx(
	accountId: string,
	kind: BankTransaction['kind'],
	amountMinor: number,
	categoryId: string | null,
): BankTransaction {
	next += 1
	return {
		id: `t${next}`,
		accountId,
		categoryId,
		kind,
		amountMinor,
		occurredOn: '2026-11-20',
		note: null,
		source: 'web',
		subscriptionId: null,
		createdAt: '2026-11-20T09:00:00.000Z',
	}
}

const MONTH = [
	tx('card', 'income', 210_000, 'pay'),
	tx('card', 'expense', 120_000, 'rent'),
	tx('card', 'expense', 1_250, 'food'),
	tx('cash', 'expense', 250, 'bus'),
	tx('cash', 'expense', 3_000, 'food'),
	tx('mono', 'expense', 32_000, 'food'),
]

describe('ofAccount', () => {
	test('keeps one account, or all with none chosen', () => {
		expect(ofAccount(MONTH, 'cash').map((t) => t.amountMinor)).toEqual([
			250, 3_000,
		])
		expect(ofAccount(MONTH, null)).toHaveLength(MONTH.length)
	})
})

describe('moneyFlow', () => {
	test('adds up in and out', () => {
		expect(moneyFlow(ofAccount(MONTH, 'card'))).toEqual({
			incomeMinor: 210_000,
			expenseMinor: 121_250,
		})
		expect(moneyFlow([])).toEqual({ incomeMinor: 0, expenseMinor: 0 })
	})
})

describe('currencies', () => {
	test("the default account's currency comes first", () => {
		expect(accountCurrencies(ACCOUNTS)).toEqual(['EUR', 'UAH'])
		expect(accountCurrencies([MONO, { ...CASH, isDefault: false }])).toEqual([
			'UAH',
			'EUR',
		])
	})

	test('inCurrency keeps the accounts in that currency', () => {
		expect(inCurrency(MONTH, ACCOUNTS, 'UAH').map((t) => t.accountId)).toEqual([
			'mono',
		])
	})

	test('flowByCurrency lists only currencies money moved in', () => {
		expect(flowByCurrency(MONTH, ACCOUNTS)).toEqual([
			{ currency: 'EUR', incomeMinor: 210_000, expenseMinor: 124_500 },
			{ currency: 'UAH', incomeMinor: 0, expenseMinor: 32_000 },
		])
		expect(flowByCurrency(ofAccount(MONTH, 'cash'), ACCOUNTS)).toEqual([
			{ currency: 'EUR', incomeMinor: 0, expenseMinor: 3_250 },
		])
	})

	test('balancesByCurrency totals what the accounts hold', () => {
		expect(balancesByCurrency(ACCOUNTS)).toEqual([
			{ currency: 'EUR', minor: 88_820 },
			{ currency: 'UAH', minor: 1_000_000 },
		])
	})
})

describe('topSpending', () => {
	test('biggest expense categories first, income left out, at most four', () => {
		const month = [
			...inCurrency(MONTH, ACCOUNTS, 'EUR'),
			tx('card', 'expense', 900, 'fun'),
			tx('card', 'expense', 100, null),
		]
		const rows = topSpending(month, CATEGORIES)
		expect(rows.map((r) => [r.categoryId, r.minor])).toEqual([
			['rent', 120_000],
			['food', 4_250],
			['fun', 900],
			['bus', 250],
		])
		expect(rows[0]?.category).toBe(RENT)
	})

	test('a deleted category counts as one row with no category', () => {
		const rows = topSpending(
			[tx('card', 'expense', 100, null), tx('card', 'expense', 50, null)],
			CATEGORIES,
		)
		expect(rows).toEqual([
			{ categoryId: null, category: undefined, minor: 150 },
		])
	})
})

describe('surelyHasTransactions', () => {
	test('a balance that moved means transactions', () => {
		expect(surelyHasTransactions(CASH, [])).toBe(true)
	})

	test('so does one in the month on screen', () => {
		const untouched = account('new', 'EUR', 0)
		expect(surelyHasTransactions(untouched, [])).toBe(false)
		expect(
			surelyHasTransactions(untouched, [tx('new', 'expense', 100, 'food')]),
		).toBe(true)
	})
})
