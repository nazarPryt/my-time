import { featureFlags } from '@shared/feature-flags'
import { scheduleJob } from '@shared/jobs'
import { logger } from '@shared/logger'
import { readTimeZone } from '@shared/time-zone'
import { todayOn } from './lib/subscription-schedule'
import { bankSubscriptionsRepository } from './repository'
import {
	bankSubscriptionsService,
	type SubscriptionCharge,
} from './subscription-service'
import { notifySubscriptionCharges } from './telegram/subscription-notice'

export const RECORD_SUBSCRIPTIONS_JOB = 'home-bank.record-subscriptions'
const RECORD_SUBSCRIPTIONS_SCHEDULE = '0 * * * *'

type RecordSubscriptionsSummary = {
	/** Active subscriptions with a charge due by their owner's today. */
	due: number
	/** Transactions recorded. */
	recorded: number
	/** Due subscriptions left alone because the user's home-bank flag is off. */
	skipped: number
	failed: number
}

// The first place where a new day starts (UTC+14): no account's today is later.
const LATEST_TIME_ZONE = 'Pacific/Kiritimati'

/**
 * Due subscriptions per user, each user with their own today: the query
 * takes everything due by the latest date on Earth, then each user keeps
 * what is due by the date in their timezone.
 */
async function listDueByUser(now: Date) {
	const rows = await bankSubscriptionsRepository.listDue(
		todayOn(LATEST_TIME_ZONE, now),
	)
	const byUser = new Map<string, { today: string; rows: typeof rows }>()
	for (const row of rows) {
		const user = byUser.get(row.userId) ?? {
			today: todayOn(readTimeZone(row.timeZone), now),
			rows: [],
		}
		byUser.set(row.userId, user)
		if (row.nextDueOn <= user.today) user.rows.push(row)
	}
	return new Map([...byUser].filter(([, user]) => user.rows.length > 0))
}

/**
 * Records every due charge up to each user's today, one Telegram message
 * per user that got something. Safe to run any number of times; it also catches up after
 * downtime. Users with the flag off keep their next charge date, so their
 * bills are recorded once the flag is back on.
 */
export async function runSubscriptionCharges(
	now: Date = new Date(),
): Promise<RecordSubscriptionsSummary> {
	const due = await listDueByUser(now)
	const summary = { due: 0, recorded: 0, skipped: 0, failed: 0 }
	for (const { rows } of due.values()) summary.due += rows.length

	for (const [userId, { today, rows }] of due) {
		if (!featureFlags.isEnabled('home-bank', { userId })) {
			summary.skipped += rows.length
			continue
		}
		const charges: SubscriptionCharge[] = []
		for (const { id } of rows) {
			try {
				charges.push(...(await bankSubscriptionsService.chargeDue(id, today)))
			} catch (error) {
				summary.failed += 1
				logger.error(
					{ userId, subscriptionId: id, err: error },
					'bank subscription charge failed',
				)
			}
		}
		summary.recorded += charges.length
		await notifySubscriptionCharges(userId, charges)
	}

	// Fails the run (the "job failed" alert) once every other subscription had its turn.
	if (summary.failed > 0)
		throw new Error(
			`${summary.failed} of ${summary.due} due subscriptions failed (recorded ${summary.recorded}, skipped ${summary.skipped})`,
		)
	return summary
}

// Hourly: a bill due today is recorded within the hour after midnight in its
// owner's timezone, and a restart or downtime is caught up on the next run.
export function scheduleHomeBankJobs() {
	scheduleJob(
		RECORD_SUBSCRIPTIONS_JOB,
		RECORD_SUBSCRIPTIONS_SCHEDULE,
		runSubscriptionCharges,
	)
}
