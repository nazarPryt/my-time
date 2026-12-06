import { db } from '@db'
import {
	BANK_SUBSCRIPTION_UPCOMING_MAX,
	type BankSubscription,
	type BankSubscriptionMonthlyCost,
	type BankSubscriptionOverview,
	type CreateBankSubscriptionRequest,
	type Currency,
	type UpdateBankSubscriptionRequest,
} from '@my-time/contracts'
import { logger } from '@shared/logger'
import { getUserTimeZone } from '@shared/time-zone'
import {
	addDaysOn,
	daysBetween,
	isDueSoon,
	monthlyCost,
	occurrenceOn,
	todayOn,
	upcomingOn,
} from './lib/subscription-schedule'
import {
	bankAccountsRepository,
	bankSubscriptionsRepository,
	bankTransactionsRepository,
} from './repository'
import {
	checkReferences,
	type ReferenceProblem,
	recordTransaction,
} from './service'
import { notifySubscriptionCharges } from './telegram/subscription-notice'
import type {
	BankSubscriptionRecord,
	BankTransactionRecord,
	DbExecutor,
} from './types'

// Logs carry ids and the type of event only, never amounts or names.

/** Charges recorded for one subscription in one call; a long catch-up continues on the next run. */
const MAX_CHARGES_PER_CHECK = 1000
const UPCOMING_DAYS = 366

type SubscriptionEvent = 'created' | 'updated' | 'cancelled' | 'deleted'

type SaveSubscriptionResult =
	| { status: 'saved'; subscription: BankSubscription }
	| { status: ReferenceProblem }
	| { status: 'next-due-in-past' }

type UpdateSubscriptionResult =
	| SaveSubscriptionResult
	| { status: 'not-found' }
	| { status: 'amount-required' }

type CancelSubscriptionResult =
	| { status: 'cancelled'; subscription: BankSubscription }
	| { status: 'not-found' }

type DeleteSubscriptionResult = { status: 'deleted' } | { status: 'not-found' }

export type SubscriptionCharge = {
	transaction: BankTransactionRecord
	subscriptionName: string
}

function logEvent(event: SubscriptionEvent, record: BankSubscriptionRecord) {
	logger.info(
		{
			userId: record.userId,
			subscriptionId: record.id,
			accountId: record.accountId,
		},
		`bank subscription ${event}`,
	)
}

function toSubscriptionResponse(
	record: BankSubscriptionRecord,
	currency: Currency,
	today: string,
): BankSubscription {
	const active = record.cancelledAt === null
	return {
		id: record.id,
		name: record.name,
		accountId: record.accountId,
		currency,
		categoryId: record.categoryId,
		amountMinor: record.amountMinor,
		unit: record.unit,
		every: record.every,
		nextDueOn: record.nextDueOn,
		active,
		dueSoon: active && isDueSoon(record.nextDueOn, today),
		daysUntilDue: active ? daysBetween(today, record.nextDueOn) : null,
		upcomingDueOn: active
			? upcomingOn(
					record.anchorOn,
					record,
					record.nextIndex,
					addDaysOn(today, UPCOMING_DAYS),
					BANK_SUBSCRIPTION_UPCOMING_MAX,
				)
			: [],
		monthlyCostMinor: Math.round(monthlyCost(record.amountMinor, record)),
		cancelledAt: record.cancelledAt?.toISOString() ?? null,
		createdAt: record.createdAt.toISOString(),
	}
}

/**
 * Records every due date from the next charge up to `today`, each on its own
 * date, and moves the next charge past them. Call it inside a transaction
 * that holds the subscription's row lock. A date already recorded (the
 * unique index) is skipped, never recorded twice.
 */
async function chargeDue(
	tx: DbExecutor,
	subscription: BankSubscriptionRecord,
	today: string,
): Promise<{ record: BankSubscriptionRecord; charges: SubscriptionCharge[] }> {
	if (subscription.cancelledAt !== null || subscription.nextDueOn > today)
		return { record: subscription, charges: [] }

	const charges: SubscriptionCharge[] = []
	let nextIndex = subscription.nextIndex
	let nextDueOn = subscription.nextDueOn
	for (let n = 0; nextDueOn <= today && n < MAX_CHARGES_PER_CHECK; n++) {
		const transaction = await bankTransactionsRepository.createCharge(
			{
				userId: subscription.userId,
				accountId: subscription.accountId,
				categoryId: subscription.categoryId,
				kind: 'expense',
				amountMinor: subscription.amountMinor,
				occurredOn: nextDueOn,
				note: subscription.name,
				source: 'subscription',
				subscriptionId: subscription.id,
				dueOn: nextDueOn,
			},
			tx,
		)
		if (transaction)
			charges.push({ transaction, subscriptionName: subscription.name })
		nextIndex += 1
		nextDueOn = occurrenceOn(subscription.anchorOn, subscription, nextIndex)
	}
	const record = await bankSubscriptionsRepository.update(
		subscription.id,
		{ nextIndex, nextDueOn },
		tx,
	)
	return { record, charges }
}

/** Logs and counts the charges once their transaction committed, then tells Telegram. */
function afterCommit(userId: string, charges: SubscriptionCharge[]) {
	for (const charge of charges) recordTransaction('created', charge.transaction)
	// Not awaited: a slow Telegram must not hold the request.
	if (charges.length > 0) void notifySubscriptionCharges(userId, charges)
}

async function loadResponse(
	userId: string,
	id: string,
	today: string,
): Promise<BankSubscription | null> {
	const row = await bankSubscriptionsRepository.findWithCurrency(userId, id)
	return row
		? toSubscriptionResponse(row.subscription, row.currency, today)
		: null
}

/** One total per currency over active subscriptions, rounded once. */
function totalMonthlyCost(
	rows: { subscription: BankSubscriptionRecord; currency: Currency }[],
): BankSubscriptionMonthlyCost[] {
	const totals = new Map<Currency, number>()
	for (const { subscription, currency } of rows) {
		if (subscription.cancelledAt !== null) continue
		const cost = monthlyCost(subscription.amountMinor, subscription)
		totals.set(currency, (totals.get(currency) ?? 0) + cost)
	}
	return [...totals.entries()]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([currency, total]) => ({ currency, amountMinor: Math.round(total) }))
}

/** A new account in another currency needs the amount again. */
async function needsNewAmount(
	tx: DbExecutor,
	existing: BankSubscriptionRecord,
	patch: UpdateBankSubscriptionRequest,
): Promise<boolean> {
	if (patch.accountId === undefined || patch.amountMinor !== undefined)
		return false
	if (patch.accountId === existing.accountId) return false
	const [before, after] = await Promise.all([
		bankAccountsRepository.findById(existing.userId, existing.accountId, tx),
		bankAccountsRepository.findById(existing.userId, patch.accountId, tx),
	])
	return !!before && !!after && before.currency !== after.currency
}

export const bankSubscriptionsService = {
	list: async (
		userId: string,
		now: Date = new Date(),
	): Promise<BankSubscriptionOverview> => {
		const today = todayOn(await getUserTimeZone(userId), now)
		const rows = await bankSubscriptionsRepository.listByUser(userId)
		return {
			subscriptions: rows.map((row) =>
				toSubscriptionResponse(row.subscription, row.currency, today),
			),
			monthlyCost: totalMonthlyCost(rows),
		}
	},

	/** A first charge due today is recorded right away. */
	create: async (
		userId: string,
		input: CreateBankSubscriptionRequest,
		now: Date = new Date(),
	): Promise<SaveSubscriptionResult> => {
		const today = todayOn(await getUserTimeZone(userId), now)
		if (input.nextDueOn < today) return { status: 'next-due-in-past' }
		const problem = await checkReferences(
			userId,
			input.accountId,
			input.categoryId,
			'expense',
		)
		if (problem) return { status: problem }

		const { record, charges } = await db.transaction(async (tx) => {
			const created = await bankSubscriptionsRepository.create(
				{
					userId,
					name: input.name,
					accountId: input.accountId,
					categoryId: input.categoryId,
					amountMinor: input.amountMinor,
					unit: input.unit,
					every: input.every,
					anchorOn: input.nextDueOn,
					nextIndex: 0,
					nextDueOn: input.nextDueOn,
				},
				tx,
			)
			return chargeDue(tx, created, today)
		})
		logEvent('created', record)
		afterCommit(userId, charges)
		const subscription = await loadResponse(userId, record.id, today)
		if (!subscription) throw new Error('created subscription not found')
		return { status: 'saved', subscription }
	},

	/**
	 * Records everything due up to today under the old settings first; the
	 * change applies from the next charge. A new schedule or `nextDueOn`
	 * becomes the new anchor; a new `nextDueOn` also restarts a cancelled one.
	 */
	update: async (
		userId: string,
		id: string,
		patch: UpdateBankSubscriptionRequest,
		now: Date = new Date(),
	): Promise<UpdateSubscriptionResult> => {
		const today = todayOn(await getUserTimeZone(userId), now)
		if (patch.nextDueOn !== undefined && patch.nextDueOn < today)
			return { status: 'next-due-in-past' }

		const result = await db.transaction(async (tx) => {
			const existing = await bankSubscriptionsRepository.lock(tx, id, userId)
			if (!existing) return { status: 'not-found' as const }

			const problem = await checkReferences(
				userId,
				patch.accountId ?? existing.accountId,
				patch.categoryId === undefined ? existing.categoryId : patch.categoryId,
				'expense',
			)
			if (problem) return { status: problem }
			if (await needsNewAmount(tx, existing, patch))
				return { status: 'amount-required' as const }

			const before = await chargeDue(tx, existing, today)
			const current = before.record
			const reschedule =
				patch.unit !== undefined || patch.nextDueOn !== undefined
			const anchorOn = patch.nextDueOn ?? current.nextDueOn
			const updated = await bankSubscriptionsRepository.update(
				id,
				{
					name: patch.name,
					accountId: patch.accountId,
					categoryId: patch.categoryId,
					amountMinor: patch.amountMinor,
					unit: patch.unit,
					every: patch.every,
					...(reschedule && { anchorOn, nextIndex: 0, nextDueOn: anchorOn }),
					...(patch.nextDueOn !== undefined && { cancelledAt: null }),
				},
				tx,
			)
			const after = await chargeDue(tx, updated, today)
			return {
				status: 'updated' as const,
				record: after.record,
				charges: [...before.charges, ...after.charges],
			}
		})
		if (result.status !== 'updated') return result

		logEvent('updated', result.record)
		afterCommit(userId, result.charges)
		const subscription = await loadResponse(userId, id, today)
		if (!subscription) return { status: 'not-found' }
		return { status: 'saved', subscription }
	},

	/** Records what is due up to today, then stops; cancelling twice is a no-op. */
	cancel: async (
		userId: string,
		id: string,
		now: Date = new Date(),
	): Promise<CancelSubscriptionResult> => {
		const today = todayOn(await getUserTimeZone(userId), now)
		const result = await db.transaction(async (tx) => {
			const existing = await bankSubscriptionsRepository.lock(tx, id, userId)
			if (!existing) return null
			if (existing.cancelledAt !== null)
				return { record: existing, charges: [], changed: false }
			const { charges } = await chargeDue(tx, existing, today)
			const record = await bankSubscriptionsRepository.update(
				id,
				{ cancelledAt: now },
				tx,
			)
			return { record, charges, changed: true }
		})
		if (!result) return { status: 'not-found' }

		if (result.changed) logEvent('cancelled', result.record)
		afterCommit(userId, result.charges)
		const subscription = await loadResponse(userId, id, today)
		if (!subscription) return { status: 'not-found' }
		return { status: 'cancelled', subscription }
	},

	/** Its recorded transactions stay, without the link. */
	remove: async (
		userId: string,
		id: string,
		now: Date = new Date(),
	): Promise<DeleteSubscriptionResult> => {
		const today = todayOn(await getUserTimeZone(userId), now)
		const result = await db.transaction(async (tx) => {
			const existing = await bankSubscriptionsRepository.lock(tx, id, userId)
			if (!existing) return null
			const { charges } = await chargeDue(tx, existing, today)
			await bankSubscriptionsRepository.delete(id, tx)
			return { record: existing, charges }
		})
		if (!result) return { status: 'not-found' }

		logEvent('deleted', result.record)
		afterCommit(userId, result.charges)
		return { status: 'deleted' }
	},

	/**
	 * The scheduled check for one subscription: records what is due up to
	 * `today`. Safe to run any number of times. The Telegram message is the
	 * caller's job, so a catch-up is one message per user.
	 */
	chargeDue: async (
		id: string,
		today: string,
	): Promise<SubscriptionCharge[]> => {
		const charges = await db.transaction(async (tx) => {
			const subscription = await bankSubscriptionsRepository.lock(tx, id)
			if (!subscription) return []
			return (await chargeDue(tx, subscription, today)).charges
		})
		for (const charge of charges)
			recordTransaction('created', charge.transaction)
		return charges
	},
}
