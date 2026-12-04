import { featureFlags } from '@shared/feature-flags'
import { scheduleJob } from '@shared/jobs'
import { logger } from '@shared/logger'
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
	/** Active subscriptions with a charge due by today. */
	due: number
	/** Transactions recorded. */
	recorded: number
	/** Due subscriptions left alone because the user's home-bank flag is off. */
	skipped: number
	failed: number
}

/**
 * Records every due charge up to today, one Telegram message per user that
 * got something. Safe to run any number of times; it also catches up after
 * downtime. Users with the flag off keep their next charge date, so their
 * bills are recorded once the flag is back on.
 */
export async function runSubscriptionCharges(
	now: Date = new Date(),
): Promise<RecordSubscriptionsSummary> {
	const today = todayOn(now)
	const due = await bankSubscriptionsRepository.listDue(today)
	const byUser = new Map<string, typeof due>()
	for (const row of due)
		byUser.set(row.userId, [...(byUser.get(row.userId) ?? []), row])
	const summary = { due: due.length, recorded: 0, skipped: 0, failed: 0 }

	for (const [userId, rows] of byUser) {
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

// Hourly: a bill due today is recorded within the hour after midnight, and a
// restart or downtime is caught up on the next run.
export function scheduleHomeBankJobs() {
	scheduleJob(
		RECORD_SUBSCRIPTIONS_JOB,
		RECORD_SUBSCRIPTIONS_SCHEDULE,
		runSubscriptionCharges,
	)
}
