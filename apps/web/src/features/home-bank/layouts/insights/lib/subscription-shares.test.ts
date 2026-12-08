import { describe, expect, it } from 'bun:test'
import type { BankSubscription } from '@my-time/contracts'
import { subscriptionShares } from './subscription-shares'

function sub(
	id: string,
	monthlyCostMinor: number,
	currency: BankSubscription['currency'] = 'EUR',
): BankSubscription {
	return {
		id,
		name: id,
		accountId: 'a',
		currency,
		categoryId: null,
		amountMinor: monthlyCostMinor,
		unit: 'month',
		every: 1,
		nextDueOn: '2026-12-01',
		active: true,
		dueSoon: false,
		daysUntilDue: 5,
		upcomingDueOn: ['2026-12-01'],
		monthlyCostMinor,
		cancelledAt: null,
		createdAt: '2026-11-01T00:00:00.000Z',
	}
}

describe('subscriptionShares', () => {
	it('is empty without subscriptions', () => {
		expect(subscriptionShares([], [])).toEqual({
			main: null,
			others: [],
			rows: [],
			bar: [],
		})
	})

	it('sorts by monthly cost and shares within each currency', () => {
		const result = subscriptionShares(
			[sub('vps', 500), sub('rent', 1500), sub('phone', 300, 'USD')],
			[
				{ currency: 'EUR', amountMinor: 2000 },
				{ currency: 'USD', amountMinor: 300 },
			],
		)
		expect(result.main).toEqual({ currency: 'EUR', amountMinor: 2000 })
		expect(result.others).toEqual([{ currency: 'USD', amountMinor: 300 }])
		expect(result.rows.map((r) => [r.subscription.id, r.share])).toEqual([
			['rent', 0.75],
			['vps', 0.25],
			['phone', 1],
		])
		expect(result.bar.map((r) => r.subscription.id)).toEqual(['rent', 'vps'])
	})
})
