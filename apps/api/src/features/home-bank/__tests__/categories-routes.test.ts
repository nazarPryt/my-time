import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import { BankCategorySchema, HOME_BANK_ERRORS } from '@my-time/contracts'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import {
	listCategories,
	registerUser,
	resetFlags,
	seedAccount,
} from './fixtures'

const api = treaty(app, { parseDate: false }).api.v1
const bank = api['home-bank']

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	resetFlags()
	await cleanDatabase()
})

describe('GET /home-bank/categories', () => {
	it('is empty until the first account brings the starter set', async () => {
		const user = await registerUser('bank-cat-empty@example.com')
		expect(await listCategories(user)).toEqual([])
	})

	it('lists the starter set by kind: income first, then expenses', async () => {
		const user = await registerUser('bank-cat-starter@example.com')
		await seedAccount(user.userId)
		const categories = await listCategories(user)
		const kinds = categories.map((c) => c.kind)
		expect(kinds.indexOf('expense')).toBe(kinds.lastIndexOf('income') + 1)
		expect(categories.map((c) => c.name)).toContain('Groceries')
	})
})

describe('POST /home-bank/categories', () => {
	it('adds a category', async () => {
		const user = await registerUser('bank-cat-add@example.com')
		const { data, status } = await bank.categories.post(
			{ name: ' Pets ', kind: 'expense' },
			{ headers: user.headers },
		)
		expect(status).toBe(201)
		expect(BankCategorySchema.parse(data)).toMatchObject({
			name: 'Pets',
			kind: 'expense',
		})
		expect(await listCategories(user)).toHaveLength(1)
	})

	it('answers 409 for a name the user has for that kind, ignoring case', async () => {
		const { headers } = await registerUser('bank-cat-dup@example.com')
		await bank.categories.post({ name: 'Pets', kind: 'expense' }, { headers })
		const { status, error } = await bank.categories.post(
			{ name: 'pets', kind: 'expense' },
			{ headers },
		)
		expect(status).toBe(409)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.CATEGORY_NAME_TAKEN)
	})

	it('allows the same name for the other kind', async () => {
		const { headers } = await registerUser('bank-cat-kinds@example.com')
		await bank.categories.post({ name: 'Other', kind: 'expense' }, { headers })
		const { status } = await bank.categories.post(
			{ name: 'Other', kind: 'income' },
			{ headers },
		)
		expect(status).toBe(201)
	})

	it('answers 422 for an empty name', async () => {
		const { headers } = await registerUser('bank-cat-empty-name@example.com')
		const { status } = await bank.categories.post(
			{ name: '  ', kind: 'expense' },
			{ headers },
		)
		expect(status).toBe(422)
	})
})
