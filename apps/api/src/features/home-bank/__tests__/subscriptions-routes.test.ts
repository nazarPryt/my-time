import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import {
	BankSubscriptionOverviewSchema,
	BankSubscriptionSchema,
	type BankSubscriptionUnit,
	BankTransactionListSchema,
	DEFAULT_TIME_ZONE,
	HOME_BANK_ERRORS,
} from '@my-time/contracts'
import { dateKey } from '@shared/time-zone'
import { addDays } from 'date-fns'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'
import {
	categoryNamed,
	listCategories,
	registerUser,
	resetFlags,
	seedAccount,
	seedSubscription,
	type TestUser,
} from './fixtures'

const api = treaty(app, { parseDate: false }).api.v1
const bank = api['home-bank']
const UNKNOWN_ID = '11111111-1111-4111-8111-111111111111'

// Routes use the real clock; dates are relative to today in a new account's
// timezone, whatever the server's is.
const day = (offset: number) =>
	dateKey(addDays(new Date(), offset), DEFAULT_TIME_ZONE)
const TODAY = day(0)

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
		utilities: categoryNamed(categories, 'Utilities', 'expense'),
		salary: categoryNamed(categories, 'Salary', 'income'),
	}
}

async function overview(user: TestUser) {
	const { data } = await bank.subscriptions.get({ headers: user.headers })
	return BankSubscriptionOverviewSchema.parse(data)
}

async function transactionsOf(user: TestUser, month = TODAY.slice(0, 7)) {
	const { data } = await bank.transactions.get({
		query: { month },
		headers: user.headers,
	})
	return BankTransactionListSchema.parse(data)
}

const vps = (accountId: string, nextDueOn = day(3)) => ({
	name: 'VPS',
	accountId,
	categoryId: null,
	amountMinor: 500,
	unit: 'month' as BankSubscriptionUnit,
	every: 1,
	nextDueOn,
})

describe('POST /home-bank/subscriptions', () => {
	it('creates a subscription without charging it before its date', async () => {
		const { user, account, utilities } = await setUp('subs-create@example.com')

		const { data, status } = await bank.subscriptions.post(
			{ ...vps(account.id), categoryId: utilities.id },
			{ headers: user.headers },
		)

		expect(status).toBe(201)
		const subscription = BankSubscriptionSchema.parse(data)
		expect(subscription).toMatchObject({
			name: 'VPS',
			currency: 'EUR',
			categoryId: utilities.id,
			nextDueOn: day(3),
			active: true,
			dueSoon: true,
			daysUntilDue: 3,
			monthlyCostMinor: 500,
			cancelledAt: null,
		})
		expect(subscription.upcomingDueOn.slice(0, 1)).toEqual([day(3)])
		// A year ahead of today: twelve or thirteen monthly charges, by month lengths.
		expect(subscription.upcomingDueOn.length).toBeGreaterThanOrEqual(12)
		expect(subscription.upcomingDueOn.at(-1)! <= day(366)).toBe(true)
		expect(await transactionsOf(user, day(3).slice(0, 7))).toEqual([])
	})

	it('records a first charge due today right away, linked to the subscription', async () => {
		const { user, account } = await setUp('subs-today@example.com')

		const { data } = await bank.subscriptions.post(vps(account.id, TODAY), {
			headers: user.headers,
		})

		const subscription = BankSubscriptionSchema.parse(data)
		expect(subscription.nextDueOn > TODAY).toBe(true)
		const [charge] = await transactionsOf(user)
		expect(charge).toMatchObject({
			kind: 'expense',
			amountMinor: 500,
			occurredOn: TODAY,
			note: 'VPS',
			source: 'subscription',
			subscriptionId: subscription.id,
		})
	})

	it.each([
		[
			'a date before today',
			{ nextDueOn: day(-1) },
			HOME_BANK_ERRORS.NEXT_DUE_IN_PAST,
		],
		[
			'an unknown account',
			{ accountId: UNKNOWN_ID },
			HOME_BANK_ERRORS.INVALID_ACCOUNT,
		],
		[
			'an unknown category',
			{ categoryId: UNKNOWN_ID },
			HOME_BANK_ERRORS.INVALID_CATEGORY,
		],
	])('rejects %s', async (_, patch, error) => {
		const { user, account } = await setUp('subs-invalid@example.com')
		const { status, error: body } = await bank.subscriptions.post(
			{ ...vps(account.id), ...patch },
			{ headers: user.headers },
		)
		expect(status).toBe(400)
		expect(body?.value).toEqual(error)
	})

	it('rejects an income category', async () => {
		const { user, account, salary } = await setUp('subs-income@example.com')
		const { status, error } = await bank.subscriptions.post(
			{ ...vps(account.id), categoryId: salary.id },
			{ headers: user.headers },
		)
		expect(status).toBe(400)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.INVALID_CATEGORY)
	})

	it('validates the schedule and the name', async () => {
		const { user, account } = await setUp('subs-validate@example.com')
		const post = (patch: Record<string, unknown>) =>
			bank.subscriptions.post(
				{ ...vps(account.id), ...patch } as ReturnType<typeof vps>,
				{ headers: user.headers },
			)
		expect((await post({ unit: 'year', every: 11 })).status).toBe(422)
		expect((await post({ unit: 'month', every: 0 })).status).toBe(422)
		expect((await post({ unit: 'day', every: 3650 })).status).toBe(201)
		expect((await post({ name: 'x'.repeat(201) })).status).toBe(422)
		expect((await post({ name: '   ' })).status).toBe(422)
	})
})

describe('GET /home-bank/subscriptions', () => {
	it('sorts by next charge and totals the monthly cost per currency', async () => {
		const { user, account } = await setUp('subs-list@example.com')
		const usd = await seedAccount(user.userId, { name: 'US', currency: 'USD' })
		const post = (body: ReturnType<typeof vps>) =>
			bank.subscriptions.post(body, { headers: user.headers })
		await post({ ...vps(account.id, day(20)), name: 'Rent', amountMinor: 1000 })
		await post({
			...vps(account.id, day(2)),
			name: 'Domain',
			unit: 'year',
			amountMinor: 1200,
		})
		await post({ ...vps(usd.id, day(10)), name: 'Phone', amountMinor: 333 })
		const { data: weekly } = await post({
			...vps(account.id, day(30)),
			name: 'Weekly',
			unit: 'week',
			amountMinor: 100,
		})
		await bank
			.subscriptions({ id: BankSubscriptionSchema.parse(weekly).id })
			.cancel.post(undefined, { headers: user.headers })

		const result = await overview(user)

		expect(result.subscriptions.map((s) => [s.name, s.dueSoon])).toEqual([
			['Domain', true],
			['Phone', false],
			['Rent', false],
			['Weekly', false],
		])
		// 1000 + 1200 / 12, cancelled weekly not counted.
		expect(result.monthlyCost).toEqual([
			{ currency: 'EUR', amountMinor: 1100 },
			{ currency: 'USD', amountMinor: 333 },
		])
	})
})

describe('PATCH /home-bank/subscriptions/:id', () => {
	it('changes the amount from the next charge on', async () => {
		const { user, account } = await setUp('subs-amount@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: day(5),
		})

		const { data, status } = await bank
			.subscriptions({ id: subscription.id })
			.patch(
				{ amountMinor: 700, name: 'Bigger VPS' },
				{ headers: user.headers },
			)

		expect(status).toBe(200)
		expect(data).toMatchObject({
			amountMinor: 700,
			name: 'Bigger VPS',
			nextDueOn: day(5),
		})
	})

	it('records a charge due today under the old settings before applying an edit', async () => {
		const { user, account } = await setUp('subs-edit-due@example.com')
		// Created yesterday for today; the hourly job hasn't run yet.
		const subscription = await seedSubscription(
			user.userId,
			{ accountId: account.id, nextDueOn: TODAY },
			addDays(new Date(), -1),
		)

		const { data } = await bank
			.subscriptions({ id: subscription.id })
			.patch({ amountMinor: 900, nextDueOn: TODAY }, { headers: user.headers })

		// Today's charge keeps the old amount and isn't recorded twice.
		const charges = await transactionsOf(user)
		expect(charges.map((t) => [t.occurredOn, t.amountMinor])).toEqual([
			[TODAY, 500],
		])
		expect(BankSubscriptionSchema.parse(data).nextDueOn > TODAY).toBe(true)
	})

	it('makes a new next charge date the anchor', async () => {
		const { user, account } = await setUp('subs-anchor@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: day(5),
		})

		const { data } = await bank
			.subscriptions({ id: subscription.id })
			.patch(
				{ unit: 'week', every: 2, nextDueOn: day(1) },
				{ headers: user.headers },
			)

		expect(data).toMatchObject({ unit: 'week', every: 2, nextDueOn: day(1) })
	})

	it('asks for the amount again when moving to an account in another currency', async () => {
		const { user, account } = await setUp('subs-currency@example.com')
		const usd = await seedAccount(user.userId, { name: 'US', currency: 'USD' })
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: day(5),
		})
		const patch = bank.subscriptions({ id: subscription.id }).patch

		const refused = await patch(
			{ accountId: usd.id },
			{ headers: user.headers },
		)
		expect(refused.status).toBe(400)
		expect(refused.error?.value).toEqual(
			HOME_BANK_ERRORS.SUBSCRIPTION_AMOUNT_REQUIRED,
		)

		const moved = await patch(
			{ accountId: usd.id, amountMinor: 600 },
			{ headers: user.headers },
		)
		expect(moved.data).toMatchObject({ currency: 'USD', amountMinor: 600 })
	})

	it('rejects a past date, a lone unit, and another user’s subscription', async () => {
		const { user, account } = await setUp('subs-patch-bad@example.com')
		const other = await registerUser('subs-patch-other@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: day(5),
		})

		const past = await bank
			.subscriptions({ id: subscription.id })
			.patch({ nextDueOn: day(-1) }, { headers: user.headers })
		expect(past.error?.value).toEqual(HOME_BANK_ERRORS.NEXT_DUE_IN_PAST)

		const lone = await bank
			.subscriptions({ id: subscription.id })
			.patch({ unit: 'year' }, { headers: user.headers })
		expect(lone.status).toBe(422)

		const foreign = await bank
			.subscriptions({ id: subscription.id })
			.patch({ name: 'Mine' }, { headers: other.headers })
		expect(foreign.status).toBe(404)
		expect(foreign.error?.value).toEqual(
			HOME_BANK_ERRORS.SUBSCRIPTION_NOT_FOUND,
		)
	})
})

describe('cancel and restart', () => {
	it('stops charging, then restarts from a new next charge date', async () => {
		const { user, account } = await setUp('subs-cancel@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: day(5),
		})
		const one = bank.subscriptions({ id: subscription.id })

		const { data: cancelled } = await one.cancel.post(undefined, {
			headers: user.headers,
		})
		expect(cancelled).toMatchObject({
			active: false,
			dueSoon: false,
			daysUntilDue: null,
			upcomingDueOn: [],
		})
		expect((await overview(user)).monthlyCost).toEqual([])

		const { data: restarted } = await one.patch(
			{ nextDueOn: TODAY },
			{ headers: user.headers },
		)
		expect(restarted).toMatchObject({ active: true, cancelledAt: null })
		expect((await transactionsOf(user)).map((t) => t.occurredOn)).toEqual([
			TODAY,
		])
	})
})

describe('DELETE /home-bank/subscriptions/:id', () => {
	it('keeps its past transactions, without the link', async () => {
		const { user, account } = await setUp('subs-delete@example.com')
		const subscription = await seedSubscription(
			user.userId,
			{ accountId: account.id, nextDueOn: TODAY },
			new Date(),
		)

		const { status } = await bank
			.subscriptions({ id: subscription.id })
			.delete(undefined, { headers: user.headers })

		expect(status).toBe(204)
		expect((await overview(user)).subscriptions).toEqual([])
		const [charge] = await transactionsOf(user)
		expect(charge).toMatchObject({
			source: 'subscription',
			subscriptionId: null,
		})
	})

	it('answers 404 for an unknown id', async () => {
		const { user } = await setUp('subs-delete-404@example.com')
		const { status } = await bank
			.subscriptions({ id: UNKNOWN_ID })
			.delete(undefined, { headers: user.headers })
		expect(status).toBe(404)
	})
})

describe('accounts and categories used by a subscription', () => {
	it('refuses to delete an account a subscription uses, cancelled or not', async () => {
		const { user, account } = await setUp('subs-account@example.com')
		const spare = await seedAccount(user.userId, { name: 'Spare' })
		const subscription = await seedSubscription(user.userId, {
			accountId: spare.id,
			nextDueOn: day(5),
		})
		await bank
			.subscriptions({ id: subscription.id })
			.cancel.post(undefined, { headers: user.headers })

		const { status, error } = await bank
			.accounts({ id: spare.id })
			.delete(undefined, { headers: user.headers })

		expect(status).toBe(409)
		expect(error?.value).toEqual(HOME_BANK_ERRORS.ACCOUNT_HAS_SUBSCRIPTIONS)
		expect(account.id).not.toBe(spare.id)
	})
})

describe('transactions routes never take subscription fields', () => {
	it('ignores source, link and due date sent by a client', async () => {
		const { user, account } = await setUp('subs-forged@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: day(5),
		})
		const forged = {
			accountId: account.id,
			categoryId: null,
			kind: 'expense' as const,
			amountMinor: 100,
			occurredOn: TODAY,
			source: 'subscription',
			subscriptionId: subscription.id,
			dueOn: TODAY,
		}

		const { data: created } = await bank.transactions.post(forged, {
			headers: user.headers,
		})
		expect(created).toMatchObject({ source: 'web', subscriptionId: null })

		const { data: patched } = await bank
			.transactions({ id: created?.id ?? UNKNOWN_ID })
			.patch(
				{
					amountMinor: 200,
					source: 'subscription',
					subscriptionId: subscription.id,
				} as {
					amountMinor: number
				},
				{ headers: user.headers },
			)
		expect(patched).toMatchObject({
			amountMinor: 200,
			source: 'web',
			subscriptionId: null,
		})
	})
})
