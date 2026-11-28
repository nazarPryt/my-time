import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import {
	BankAccountListSchema,
	BankAccountSchema,
	HOME_BANK_ERRORS,
} from '@my-time/contracts'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { STARTER_CATEGORIES } from '../lib/starter-categories'
import {
	listCategories,
	registerUser,
	resetFlags,
	seedAccount,
	seedTransaction,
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

describe('GET /home-bank/accounts', () => {
	it('returns an empty list for a new user', async () => {
		const { headers } = await registerUser('bank-acc-empty@example.com')
		const { data, status } = await bank.accounts.get({ headers })
		expect(status).toBe(200)
		expect(BankAccountListSchema.parse(data)).toEqual([])
	})

	it('returns each balance as opening balance + income − expenses', async () => {
		const { userId, headers } = await registerUser('bank-acc-bal@example.com')
		const card = await seedAccount(userId, { openingBalanceMinor: 10_000 })
		const cash = await seedAccount(userId, {
			name: 'Cash',
			openingBalanceMinor: -500,
		})
		await seedTransaction(userId, {
			accountId: card.id,
			kind: 'income',
			amountMinor: 2_500,
		})
		await seedTransaction(userId, {
			accountId: card.id,
			kind: 'expense',
			amountMinor: 1_250,
		})
		await seedTransaction(userId, {
			accountId: cash.id,
			kind: 'expense',
			amountMinor: 100,
		})

		const { data } = await bank.accounts.get({ headers })
		const accounts = BankAccountListSchema.parse(data)
		expect(accounts.map((a) => [a.name, a.balanceMinor])).toEqual([
			['Main card', 11_250],
			['Cash', -600],
		])
	})

	it('lists only the user’s own accounts', async () => {
		const me = await registerUser('bank-acc-me@example.com')
		const other = await registerUser('bank-acc-other@example.com')
		await seedAccount(other.userId, { name: 'Theirs' })

		const { data } = await bank.accounts.get({ headers: me.headers })
		expect(data).toEqual([])
	})
})

describe('POST /home-bank/accounts', () => {
	it('creates the first account as the default and seeds the starter categories', async () => {
		const user = await registerUser('bank-acc-first@example.com')
		const { data, status } = await bank.accounts.post(
			{ name: '  Main card ', currency: 'EUR', openingBalanceMinor: 84_320 },
			{ headers: user.headers },
		)
		expect(status).toBe(201)
		const account = BankAccountSchema.parse(data)
		expect(account).toMatchObject({
			name: 'Main card',
			currency: 'EUR',
			openingBalanceMinor: 84_320,
			balanceMinor: 84_320,
			isDefault: true,
		})

		const categories = await listCategories(user)
		expect(categories).toHaveLength(STARTER_CATEGORIES.length)
	})

	it('adds later accounts as non-default without seeding categories again', async () => {
		const user = await registerUser('bank-acc-second@example.com')
		await seedAccount(user.userId)
		await bank.categories.post(
			{ name: 'Pets', kind: 'expense' },
			{ headers: user.headers },
		)

		const { data, status } = await bank.accounts.post(
			{ name: 'Savings', currency: 'USD', openingBalanceMinor: 0 },
			{ headers: user.headers },
		)
		expect(status).toBe(201)
		expect(BankAccountSchema.parse(data).isDefault).toBe(false)
		expect(await listCategories(user)).toHaveLength(
			STARTER_CATEGORIES.length + 1,
		)
	})

	it('answers 409 for a name the user already has, ignoring case', async () => {
		const { userId, headers } = await registerUser('bank-acc-dup@example.com')
		await seedAccount(userId, { name: 'Cash' })
		const { status, error } = await bank.accounts.post(
			{ name: 'CASH', currency: 'EUR', openingBalanceMinor: 0 },
			{ headers },
		)
		expect(status).toBe(409)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.ACCOUNT_NAME_TAKEN)
	})

	it('allows the same name for two different users', async () => {
		const me = await registerUser('bank-acc-same-me@example.com')
		const other = await registerUser('bank-acc-same-other@example.com')
		await seedAccount(other.userId, { name: 'Cash' })
		const { status } = await bank.accounts.post(
			{ name: 'Cash', currency: 'EUR', openingBalanceMinor: 0 },
			{ headers: me.headers },
		)
		expect(status).toBe(201)
	})

	it.each([
		['an empty name', { name: '   ', currency: 'EUR', openingBalanceMinor: 0 }],
		[
			'an unknown currency',
			{ name: 'Cash', currency: 'XYZ', openingBalanceMinor: 0 },
		],
		[
			'a fractional balance',
			{ name: 'Cash', currency: 'EUR', openingBalanceMinor: 1.5 },
		],
		['no opening balance', { name: 'Cash', currency: 'EUR' }],
	])('answers 422 for %s', async (_, body) => {
		const { headers } = await registerUser('bank-acc-invalid@example.com')
		// @ts-expect-error: sending what the contract forbids
		const { status } = await bank.accounts.post(body, { headers })
		expect(status).toBe(422)
	})
})

describe('PATCH /home-bank/accounts/:id', () => {
	it('renames the account and keeps its balance', async () => {
		const { userId, headers } = await registerUser(
			'bank-acc-rename@example.com',
		)
		const account = await seedAccount(userId, { openingBalanceMinor: 700 })
		const { data, status } = await bank
			.accounts({ id: account.id })
			.patch({ name: 'Old card' }, { headers })
		expect(status).toBe(200)
		expect(BankAccountSchema.parse(data)).toMatchObject({
			id: account.id,
			name: 'Old card',
			balanceMinor: 700,
		})
	})

	it('answers 409 when another account already has the name', async () => {
		const { userId, headers } = await registerUser(
			'bank-acc-rename-dup@example.com',
		)
		await seedAccount(userId, { name: 'Cash' })
		const card = await seedAccount(userId, { name: 'Card' })
		const { status, error } = await bank
			.accounts({ id: card.id })
			.patch({ name: 'cash' }, { headers })
		expect(status).toBe(409)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.ACCOUNT_NAME_TAKEN)
	})

	it('answers 404 for an unknown account or another user’s', async () => {
		const me = await registerUser('bank-acc-rename-me@example.com')
		const other = await registerUser('bank-acc-rename-other@example.com')
		const theirs = await seedAccount(other.userId)
		for (const id of [UNKNOWN_ID, theirs.id]) {
			const { status, error } = await bank
				.accounts({ id })
				.patch({ name: 'Mine now' }, { headers: me.headers })
			expect(status).toBe(404)
			expect(error?.value).toEqual(HOME_BANK_ERRORS.ACCOUNT_NOT_FOUND)
		}
	})

	it('answers 422 for an id that is not a uuid', async () => {
		const { headers } = await registerUser('bank-acc-bad-id@example.com')
		const { status } = await bank
			.accounts({ id: 'not-a-uuid' })
			.patch({ name: 'Cash' }, { headers })
		expect(status).toBe(422)
	})
})

describe('DELETE /home-bank/accounts/:id', () => {
	it('deletes an empty account', async () => {
		const { userId, headers } = await registerUser('bank-acc-del@example.com')
		await seedAccount(userId)
		const cash = await seedAccount(userId, { name: 'Cash' })
		const { status } = await bank.accounts({ id: cash.id }).delete(undefined, {
			headers,
		})
		expect(status).toBe(204)
		const { data } = await bank.accounts.get({ headers })
		expect(data?.map((a) => a.name)).toEqual(['Main card'])
	})

	it('answers 409 while the account has transactions', async () => {
		const { userId, headers } = await registerUser(
			'bank-acc-del-used@example.com',
		)
		const account = await seedAccount(userId)
		await seedTransaction(userId, { accountId: account.id })
		const { status, error } = await bank
			.accounts({ id: account.id })
			.delete(undefined, { headers })
		expect(status).toBe(409)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY)
	})

	it('makes the oldest remaining account the default when the default goes', async () => {
		const { userId, headers } = await registerUser(
			'bank-acc-del-default@example.com',
		)
		const first = await seedAccount(userId, { name: 'First' })
		await seedAccount(userId, { name: 'Second' })
		await seedAccount(userId, { name: 'Third' })

		await bank.accounts({ id: first.id }).delete(undefined, { headers })

		const { data } = await bank.accounts.get({ headers })
		expect(data?.map((a) => [a.name, a.isDefault])).toEqual([
			['Second', true],
			['Third', false],
		])
	})

	it('answers 404 for another user’s account', async () => {
		const me = await registerUser('bank-acc-del-me@example.com')
		const other = await registerUser('bank-acc-del-other@example.com')
		const theirs = await seedAccount(other.userId)
		const { status } = await bank
			.accounts({ id: theirs.id })
			.delete(undefined, { headers: me.headers })
		expect(status).toBe(404)
		const { data } = await bank.accounts.get({ headers: other.headers })
		expect(data).toHaveLength(1)
	})
})
