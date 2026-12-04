import type {
	BankSubscription,
	BankSubscriptionOverview,
} from '@my-time/contracts'
import { MOCK_CARD } from './home-bank.mocks'

// "Today" is 26 November 2026 (MOCK_NOW); the API decides what is due soon,
// the days left and the upcoming dates, so the mocks spell them out.

export const USD_ACCOUNT = {
	...MOCK_CARD,
	id: 'a3333333-3333-4333-8333-333333333333',
	name: 'US card',
	currency: 'USD' as const,
	isDefault: false,
}

function subscription(
	fields: Partial<BankSubscription> &
		Pick<BankSubscription, 'id' | 'name' | 'nextDueOn'>,
): BankSubscription {
	return {
		accountId: MOCK_CARD.id,
		currency: 'EUR',
		categoryId: null,
		amountMinor: 1_000,
		unit: 'month',
		every: 1,
		active: true,
		dueSoon: false,
		daysUntilDue: 24,
		upcomingDueOn: [fields.nextDueOn],
		monthlyCostMinor: fields.amountMinor ?? 1_000,
		cancelledAt: null,
		createdAt: '2026-11-01T09:00:00.000Z',
		...fields,
	}
}

export const VPS = subscription({
	id: 'c1111111-1111-4111-8111-111111111111',
	name: 'VPS',
	amountMinor: 500,
	nextDueOn: '2026-11-29',
	dueSoon: true,
	daysUntilDue: 3,
	upcomingDueOn: ['2026-11-29', '2026-12-29'],
})
export const INTERNET = subscription({
	id: 'c2222222-2222-4222-8222-222222222222',
	name: 'Internet',
	amountMinor: 2_500,
	nextDueOn: '2026-12-03',
	daysUntilDue: 7,
	upcomingDueOn: ['2026-12-03', '2027-01-03'],
})
export const DOMAIN = subscription({
	id: 'c3333333-3333-4333-8333-333333333333',
	name: 'Domain',
	amountMinor: 1_200,
	unit: 'year',
	nextDueOn: '2027-03-01',
	daysUntilDue: 95,
	monthlyCostMinor: 100,
})
export const OLD_GYM = subscription({
	id: 'c4444444-4444-4444-8444-444444444444',
	name: 'Gym',
	amountMinor: 3_000,
	nextDueOn: '2026-10-05',
	active: false,
	daysUntilDue: null,
	upcomingDueOn: [],
	cancelledAt: '2026-10-01T09:00:00.000Z',
})

/** Sorted by next charge, as the API returns them; 5 + 25 + 1 = €31.00 a month. */
export const SUBSCRIPTIONS: BankSubscriptionOverview = {
	subscriptions: [VPS, INTERNET, DOMAIN, OLD_GYM],
	monthlyCost: [{ currency: 'EUR', amountMinor: 3_100 }],
}
