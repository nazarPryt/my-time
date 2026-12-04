import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import { FEATURE_FLAG_ERRORS } from '@my-time/contracts'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { registerUser, resetFlags, seedAccount } from './fixtures'

const api = treaty(app, { parseDate: false }).api.v1
const bank = api['home-bank']
const ID = '11111111-1111-4111-8111-111111111111'

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	resetFlags()
	await cleanDatabase()
})

describe('home-bank routes behind the flag', () => {
	it('answer 401 without a token', async () => {
		const { status } = await bank.accounts.get()
		expect(status).toBe(401)
	})

	it('answer 404 for every route while the flag is off', async () => {
		const { headers } = await registerUser('bank-flag-off@example.com', {
			flag: false,
		})
		const month = { month: '2026-11' }
		const calls = [
			bank.accounts.get({ headers }),
			bank.accounts.post(
				{ name: 'Cash', currency: 'EUR', openingBalanceMinor: 0 },
				{ headers },
			),
			bank.accounts({ id: ID }).patch({ name: 'Cash' }, { headers }),
			bank.accounts({ id: ID }).delete(undefined, { headers }),
			bank.categories.get({ headers }),
			bank.categories.post({ name: 'Pets', kind: 'expense' }, { headers }),
			bank.transactions.get({ query: month, headers }),
			bank.transactions.post(
				{
					accountId: ID,
					categoryId: null,
					kind: 'expense',
					amountMinor: 100,
					occurredOn: '2026-11-01',
				},
				{ headers },
			),
			bank.transactions({ id: ID }).patch({ amountMinor: 1 }, { headers }),
			bank.transactions({ id: ID }).delete(undefined, { headers }),
			bank.summary.get({ query: month, headers }),
			bank.subscriptions.get({ headers }),
			bank.subscriptions.post(
				{
					name: 'VPS',
					accountId: ID,
					categoryId: null,
					amountMinor: 500,
					unit: 'month',
					every: 1,
					nextDueOn: '2099-01-01',
				},
				{ headers },
			),
			bank.subscriptions({ id: ID }).patch({ name: 'VPS' }, { headers }),
			bank.subscriptions({ id: ID }).cancel.post(undefined, { headers }),
			bank.subscriptions({ id: ID }).delete(undefined, { headers }),
			bank.telegram.get({ headers }),
			bank.telegram.link.post(undefined, { headers }),
			bank.telegram.delete(undefined, { headers }),
		]
		for (const { status, error } of await Promise.all(calls)) {
			expect(status).toBe(404)
			expect(error?.value).toEqual(FEATURE_FLAG_ERRORS.NOT_FOUND)
		}
	})

	it('serve only the users the flag is on for', async () => {
		const me = await registerUser('bank-flag-me@example.com')
		const other = await registerUser('bank-flag-other@example.com', {
			flag: false,
		})
		await seedAccount(me.userId)

		const mine = await bank.accounts.get({ headers: me.headers })
		expect(mine.status).toBe(200)
		expect(mine.data).toHaveLength(1)

		const theirs = await bank.accounts.get({ headers: other.headers })
		expect(theirs.status).toBe(404)
	})
})
