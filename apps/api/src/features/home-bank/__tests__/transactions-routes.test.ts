import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import {
	BankTransactionListSchema,
	BankTransactionSchema,
	HOME_BANK_ERRORS,
} from '@my-time/contracts'
import { metricsRegistry } from '@shared/metrics'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import {
	categoryNamed,
	listCategories,
	registerUser,
	resetFlags,
	seedAccount,
	seedTransaction,
	type TestUser,
} from './fixtures'

const api = treaty(app, { parseDate: false }).api.v1
const bank = api['home-bank']
const UNKNOWN_ID = '11111111-1111-4111-8111-111111111111'

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	resetFlags()
	await cleanDatabase()
})

async function setUp(email: string) {
	const user = await registerUser(email)
	const account = await seedAccount(user.userId, {
		openingBalanceMinor: 10_000,
	})
	const categories = await listCategories(user)
	return {
		user,
		account,
		groceries: categoryNamed(categories, 'Groceries', 'expense'),
		salary: categoryNamed(categories, 'Salary', 'income'),
	}
}

async function balanceOf(user: TestUser, accountId: string) {
	const { data } = await bank.accounts.get({ headers: user.headers })
	return data?.find((a) => a.id === accountId)?.balanceMinor
}

async function counterValue(labels: Record<string, string>) {
	const metric = await metricsRegistry
		.getSingleMetric('bank_transactions_total')
		?.get()
	return (
		metric?.values.find((v) =>
			Object.entries(labels).every(([k, value]) => v.labels[k] === value),
		)?.value ?? 0
	)
}

describe('POST /home-bank/transactions', () => {
	it('saves an expense from the web and lowers the balance', async () => {
		const { user, account, groceries } = await setUp('bank-tx-add@example.com')
		const before = await counterValue({
			action: 'created',
			kind: 'expense',
			source: 'web',
		})

		const { data, status } = await bank.transactions.post(
			{
				accountId: account.id,
				categoryId: groceries.id,
				kind: 'expense',
				amountMinor: 1_250,
				occurredOn: '2026-11-24',
				note: '  ',
			},
			{ headers: user.headers },
		)

		expect(status).toBe(201)
		expect(BankTransactionSchema.parse(data)).toMatchObject({
			accountId: account.id,
			categoryId: groceries.id,
			kind: 'expense',
			amountMinor: 1_250,
			occurredOn: '2026-11-24',
			note: null,
			source: 'web',
		})
		expect(await balanceOf(user, account.id)).toBe(8_750)
		expect(
			await counterValue({ action: 'created', kind: 'expense', source: 'web' }),
		).toBe(before + 1)
	})

	it('saves a transaction without a category', async () => {
		const { user, account } = await setUp('bank-tx-no-cat@example.com')
		const { status } = await bank.transactions.post(
			{
				accountId: account.id,
				categoryId: null,
				kind: 'income',
				amountMinor: 500,
				occurredOn: '2026-11-01',
			},
			{ headers: user.headers },
		)
		expect(status).toBe(201)
		expect(await balanceOf(user, account.id)).toBe(10_500)
	})

	it('answers 400 for another user’s account', async () => {
		const { user, groceries } = await setUp('bank-tx-acc-me@example.com')
		const other = await registerUser('bank-tx-acc-other@example.com')
		const theirs = await seedAccount(other.userId)
		const { status, error } = await bank.transactions.post(
			{
				accountId: theirs.id,
				categoryId: groceries.id,
				kind: 'expense',
				amountMinor: 100,
				occurredOn: '2026-11-01',
			},
			{ headers: user.headers },
		)
		expect(status).toBe(400)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.INVALID_ACCOUNT)
	})

	it('answers 400 for a category of the other kind', async () => {
		const { user, account, salary } = await setUp('bank-tx-kind@example.com')
		const { status, error } = await bank.transactions.post(
			{
				accountId: account.id,
				categoryId: salary.id,
				kind: 'expense',
				amountMinor: 100,
				occurredOn: '2026-11-01',
			},
			{ headers: user.headers },
		)
		expect(status).toBe(400)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.INVALID_CATEGORY)
	})

	it.each([
		['a zero amount', { amountMinor: 0 }],
		['a negative amount', { amountMinor: -100 }],
		['a fractional amount', { amountMinor: 10.5 }],
		['an impossible date', { occurredOn: '2026-02-30' }],
		['a note over 200 characters', { note: 'x'.repeat(201) }],
	])('answers 422 for %s', async (_, override) => {
		const { user, account } = await setUp('bank-tx-invalid@example.com')
		const { status } = await bank.transactions.post(
			{
				accountId: account.id,
				categoryId: null,
				kind: 'expense',
				amountMinor: 100,
				occurredOn: '2026-11-01',
				...override,
			},
			{ headers: user.headers },
		)
		expect(status).toBe(422)
	})
})

describe('GET /home-bank/transactions?month', () => {
	it('lists the month’s transactions, newest day first', async () => {
		const { user, account } = await setUp('bank-tx-list@example.com')
		const early = await seedTransaction(user.userId, {
			accountId: account.id,
			occurredOn: '2026-11-01',
		})
		const late = await seedTransaction(user.userId, {
			accountId: account.id,
			occurredOn: '2026-11-30',
		})
		const sameDayLater = await seedTransaction(user.userId, {
			accountId: account.id,
			occurredOn: '2026-11-30',
		})
		await seedTransaction(user.userId, {
			accountId: account.id,
			occurredOn: '2026-10-31',
		})
		await seedTransaction(user.userId, {
			accountId: account.id,
			occurredOn: '2026-12-01',
		})

		const { data, status } = await bank.transactions.get({
			query: { month: '2026-11' },
			headers: user.headers,
		})
		expect(status).toBe(200)
		expect(BankTransactionListSchema.parse(data).map((t) => t.id)).toEqual([
			sameDayLater.id,
			late.id,
			early.id,
		])
	})

	it('lists only the user’s own transactions', async () => {
		const { user } = await setUp('bank-tx-list-me@example.com')
		const other = await registerUser('bank-tx-list-other@example.com')
		const theirs = await seedAccount(other.userId)
		await seedTransaction(other.userId, { accountId: theirs.id })

		const { data } = await bank.transactions.get({
			query: { month: '2026-11' },
			headers: user.headers,
		})
		expect(data).toEqual([])
	})

	it.each([
		['2026-13'],
		['2026-1'],
		['november'],
	])('answers 422 for month %p', async (month) => {
		const { user } = await setUp('bank-tx-month@example.com')
		const { status } = await bank.transactions.get({
			query: { month },
			headers: user.headers,
		})
		expect(status).toBe(422)
	})
})

describe('PATCH /home-bank/transactions/:id', () => {
	it('changes only the fields sent', async () => {
		const { user, account, groceries } = await setUp('bank-tx-edit@example.com')
		const transaction = await seedTransaction(user.userId, {
			accountId: account.id,
			categoryId: groceries.id,
			note: 'market',
		})

		const { data, status } = await bank
			.transactions({ id: transaction.id })
			.patch({ amountMinor: 4_000 }, { headers: user.headers })

		expect(status).toBe(200)
		expect(BankTransactionSchema.parse(data)).toMatchObject({
			amountMinor: 4_000,
			categoryId: groceries.id,
			note: 'market',
			occurredOn: transaction.occurredOn,
		})
		expect(await balanceOf(user, account.id)).toBe(6_000)
	})

	it('turns an expense into income together with an income category', async () => {
		const { user, account, groceries, salary } = await setUp(
			'bank-tx-flip@example.com',
		)
		const transaction = await seedTransaction(user.userId, {
			accountId: account.id,
			categoryId: groceries.id,
		})

		const kindOnly = await bank
			.transactions({ id: transaction.id })
			.patch({ kind: 'income' }, { headers: user.headers })
		expect(kindOnly.status).toBe(400)
		expect(kindOnly.error?.value).toEqual(HOME_BANK_ERRORS.INVALID_CATEGORY)

		const both = await bank
			.transactions({ id: transaction.id })
			.patch(
				{ kind: 'income', categoryId: salary.id, note: '' },
				{ headers: user.headers },
			)
		expect(both.status).toBe(200)
		expect(both.data).toMatchObject({ kind: 'income', note: null })
		expect(await balanceOf(user, account.id)).toBe(11_000)
	})

	it('moves a transaction to another account', async () => {
		const { user, account } = await setUp('bank-tx-move@example.com')
		const cash = await seedAccount(user.userId, { name: 'Cash' })
		const transaction = await seedTransaction(user.userId, {
			accountId: account.id,
		})

		const { status } = await bank
			.transactions({ id: transaction.id })
			.patch({ accountId: cash.id }, { headers: user.headers })
		expect(status).toBe(200)
		expect(await balanceOf(user, account.id)).toBe(10_000)
		expect(await balanceOf(user, cash.id)).toBe(-1_000)
	})

	it('answers 404 for an unknown transaction or another user’s', async () => {
		const { user } = await setUp('bank-tx-edit-me@example.com')
		const other = await registerUser('bank-tx-edit-other@example.com')
		const theirAccount = await seedAccount(other.userId)
		const theirs = await seedTransaction(other.userId, {
			accountId: theirAccount.id,
		})
		for (const id of [UNKNOWN_ID, theirs.id]) {
			const { status, error } = await bank
				.transactions({ id })
				.patch({ amountMinor: 1 }, { headers: user.headers })
			expect(status).toBe(404)
			expect(error?.value).toEqual(HOME_BANK_ERRORS.TRANSACTION_NOT_FOUND)
		}
	})
})

describe('DELETE /home-bank/transactions/:id', () => {
	it('deletes the transaction and restores the balance', async () => {
		const { user, account } = await setUp('bank-tx-del@example.com')
		const transaction = await seedTransaction(user.userId, {
			accountId: account.id,
		})

		const first = await bank
			.transactions({ id: transaction.id })
			.delete(undefined, { headers: user.headers })
		expect(first.status).toBe(204)
		expect(await balanceOf(user, account.id)).toBe(10_000)

		const again = await bank
			.transactions({ id: transaction.id })
			.delete(undefined, { headers: user.headers })
		expect(again.status).toBe(404)
	})

	it('leaves another user’s transaction alone', async () => {
		const { user } = await setUp('bank-tx-del-me@example.com')
		const other = await registerUser('bank-tx-del-other@example.com')
		const theirAccount = await seedAccount(other.userId)
		const theirs = await seedTransaction(other.userId, {
			accountId: theirAccount.id,
		})

		const { status } = await bank
			.transactions({ id: theirs.id })
			.delete(undefined, { headers: user.headers })
		expect(status).toBe(404)
		expect(await balanceOf(other, theirAccount.id)).toBe(-1_000)
	})
})
