import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import { BankMonthSummarySchema } from '@my-time/contracts'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import {
	registerUser,
	resetFlags,
	seedAccount,
	seedTransaction,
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

describe('GET /home-bank/summary?month', () => {
	it('has no totals before the first account', async () => {
		const { headers } = await registerUser('bank-sum-empty@example.com')
		const { data, status } = await bank.summary.get({
			query: { month: '2026-11' },
			headers,
		})
		expect(status).toBe(200)
		expect(BankMonthSummarySchema.parse(data)).toEqual({
			month: '2026-11',
			totals: [],
		})
	})

	it('totals in, out and net per currency, for that month only', async () => {
		const { userId, headers } = await registerUser('bank-sum@example.com')
		const card = await seedAccount(userId, { name: 'Card' })
		const cash = await seedAccount(userId, { name: 'Cash' })
		const dollars = await seedAccount(userId, {
			name: 'Dollars',
			currency: 'USD',
		})
		await seedAccount(userId, { name: 'Pounds', currency: 'GBP' })

		const add = (
			accountId: string,
			kind: 'income' | 'expense',
			amountMinor: number,
			occurredOn = '2026-11-10',
		) => seedTransaction(userId, { accountId, kind, amountMinor, occurredOn })
		await add(card.id, 'income', 200_000)
		await add(card.id, 'expense', 1_250)
		await add(cash.id, 'expense', 750)
		await add(dollars.id, 'expense', 3_000)
		await add(card.id, 'income', 99_999, '2026-10-31')
		await add(card.id, 'expense', 99_999, '2026-12-01')

		const { data } = await bank.summary.get({
			query: { month: '2026-11' },
			headers,
		})
		expect(BankMonthSummarySchema.parse(data).totals).toEqual([
			{
				currency: 'EUR',
				incomeMinor: 200_000,
				expenseMinor: 2_000,
				netMinor: 198_000,
			},
			{ currency: 'GBP', incomeMinor: 0, expenseMinor: 0, netMinor: 0 },
			{
				currency: 'USD',
				incomeMinor: 0,
				expenseMinor: 3_000,
				netMinor: -3_000,
			},
		])
	})

	it('answers 422 without a month', async () => {
		const { headers } = await registerUser('bank-sum-no-month@example.com')
		// @ts-expect-error: the month is required
		const { status } = await bank.summary.get({ query: {}, headers })
		expect(status).toBe(422)
	})
})
