import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { db } from '@db'
import { bankCategories, bankTransactions, users } from '@db/schema'
import { asc, eq } from 'drizzle-orm'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { runSubscriptionCharges } from '../jobs'
import { bankSubscriptionsRepository } from '../repository'
import { bankSubscriptionsService } from '../subscription-service'
import {
	categoryNamed,
	flags,
	listCategories,
	registerUser,
	resetFlags,
	seedAccount,
	seedSubscription,
} from './fixtures'

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	resetFlags()
	await cleanDatabase()
})

/** Noon UTC, so a run "on" a date is that date for a new account (Rome). */
const at = (date: string) => new Date(`${date}T12:00:00Z`)

async function chargesOf(userId: string) {
	const rows = await db
		.select()
		.from(bankTransactions)
		.where(eq(bankTransactions.userId, userId))
		.orderBy(asc(bankTransactions.occurredOn))
	return rows.map((t) => [t.occurredOn, t.amountMinor, t.dueOn])
}

async function nextDueOn(userId: string, id: string) {
	const row = await bankSubscriptionsRepository.findWithCurrency(userId, id)
	return row?.subscription.nextDueOn
}

async function setUp(email: string) {
	const user = await registerUser(email)
	const account = await seedAccount(user.userId)
	return { user, account }
}

describe('runSubscriptionCharges', () => {
	it('catches up every missed date, each on its own due date, clamped to month ends', async () => {
		const { user, account } = await setUp('job-catchup@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-31',
		})

		const summary = await runSubscriptionCharges(at('2027-04-02'))

		expect(summary).toEqual({ due: 1, recorded: 3, skipped: 0, failed: 0 })
		expect(await chargesOf(user.userId)).toEqual([
			['2027-01-31', 500, '2027-01-31'],
			['2027-02-28', 500, '2027-02-28'],
			['2027-03-31', 500, '2027-03-31'],
		])
		expect(await nextDueOn(user.userId, subscription.id)).toBe('2027-04-30')
	})

	it('never records a date twice, however often it runs', async () => {
		const { user, account } = await setUp('job-twice@example.com')
		await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-10',
		})

		const runs = await Promise.all([
			runSubscriptionCharges(at('2027-02-10')),
			runSubscriptionCharges(at('2027-02-10')),
		])
		await runSubscriptionCharges(at('2027-02-10'))

		expect(runs.reduce((sum, run) => sum + run.recorded, 0)).toBe(2)
		expect(await chargesOf(user.userId)).toHaveLength(2)
	})

	it('does not bring back a deleted charge', async () => {
		const { user, account } = await setUp('job-deleted@example.com')
		await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-10',
		})
		await runSubscriptionCharges(at('2027-01-10'))
		await db
			.delete(bankTransactions)
			.where(eq(bankTransactions.userId, user.userId))

		const summary = await runSubscriptionCharges(at('2027-01-11'))

		expect(summary.recorded).toBe(0)
		expect(await chargesOf(user.userId)).toEqual([])
	})

	it('skips users whose flag is off without moving their next charge', async () => {
		const { user, account } = await setUp('job-flag@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-10',
		})
		flags.reset()

		const off = await runSubscriptionCharges(at('2027-02-12'))
		expect(off).toEqual({ due: 1, recorded: 0, skipped: 1, failed: 0 })
		expect(await nextDueOn(user.userId, subscription.id)).toBe('2027-01-10')

		flags.enable('home-bank', [user.userId])
		const on = await runSubscriptionCharges(at('2027-02-12'))
		expect(on.recorded).toBe(2)
	})

	it('charges each user by today in their own timezone', async () => {
		const rome = await setUp('job-rome@example.com')
		const kiritimati = await setUp('job-kiritimati@example.com')
		await db
			.update(users)
			.set({ timeZone: 'Pacific/Kiritimati' })
			.where(eq(users.id, kiritimati.user.userId))
		for (const { user, account } of [rome, kiritimati])
			await seedSubscription(
				user.userId,
				{ accountId: account.id, nextDueOn: '2027-03-02' },
				at('2027-02-20'),
			)

		// 1 March in Rome, already 2 March on Kiritimati (UTC+14).
		const summary = await runSubscriptionCharges(
			new Date('2027-03-01T12:00:00Z'),
		)

		expect(summary).toEqual({ due: 1, recorded: 1, skipped: 0, failed: 0 })
		expect(await chargesOf(rome.user.userId)).toEqual([])
		expect(await chargesOf(kiritimati.user.userId)).toEqual([
			['2027-03-02', 500, '2027-03-02'],
		])
	})

	it('leaves cancelled subscriptions and future dates alone', async () => {
		const { user, account } = await setUp('job-cancelled@example.com')
		const cancelled = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-10',
		})
		await bankSubscriptionsService.cancel(
			user.userId,
			cancelled.id,
			at('2027-01-05'),
		)
		await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-03-01',
		})

		const summary = await runSubscriptionCharges(at('2027-02-12'))

		expect(summary).toEqual({ due: 0, recorded: 0, skipped: 0, failed: 0 })
	})

	it('records what was due under the old settings before an edit, then the new rhythm', async () => {
		const { user, account } = await setUp('job-edit@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-15',
		})

		// Edited on 20 Feb: Jan 15 and Feb 15 are recorded at 500 first.
		await bankSubscriptionsService.update(
			user.userId,
			subscription.id,
			{ amountMinor: 800, unit: 'week', every: 1, nextDueOn: '2027-02-22' },
			at('2027-02-20'),
		)
		await runSubscriptionCharges(at('2027-03-01'))

		expect(await chargesOf(user.userId)).toEqual([
			['2027-01-15', 500, '2027-01-15'],
			['2027-02-15', 500, '2027-02-15'],
			['2027-02-22', 800, '2027-02-22'],
			['2027-03-01', 800, '2027-03-01'],
		])
	})

	it('records up to cancellation, and from the new date after a restart', async () => {
		const { user, account } = await setUp('job-restart@example.com')
		const subscription = await seedSubscription(user.userId, {
			accountId: account.id,
			nextDueOn: '2027-01-15',
		})
		await bankSubscriptionsService.cancel(
			user.userId,
			subscription.id,
			at('2027-02-20'),
		)
		await runSubscriptionCharges(at('2027-05-01'))
		await bankSubscriptionsService.update(
			user.userId,
			subscription.id,
			{ nextDueOn: '2027-05-03' },
			at('2027-05-01'),
		)
		await runSubscriptionCharges(at('2027-06-03'))

		expect((await chargesOf(user.userId)).map(([date]) => date)).toEqual([
			'2027-01-15',
			'2027-02-15',
			'2027-05-03',
			'2027-06-03',
		])
	})

	it('keeps charging without a category once the category is deleted', async () => {
		const { user, account } = await setUp('job-category@example.com')
		const category = categoryNamed(
			await listCategories(user),
			'Rent',
			'expense',
		)
		await seedSubscription(user.userId, {
			accountId: account.id,
			categoryId: category.id,
			nextDueOn: '2027-01-10',
		})
		await db.delete(bankCategories).where(eq(bankCategories.id, category.id))

		await runSubscriptionCharges(at('2027-01-10'))

		const [charge] = await db
			.select()
			.from(bankTransactions)
			.where(eq(bankTransactions.userId, user.userId))
		expect(charge?.categoryId).toBeNull()
	})
})
