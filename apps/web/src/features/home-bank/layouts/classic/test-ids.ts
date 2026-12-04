const P = 'home-bank-classic'

export const CLASSIC_TEST_IDS = {
	subscriptions: `${P}-subscriptions`,
	subscriptionsCost: `${P}-subscriptions-cost`,
	subscriptionsLoading: `${P}-subscriptions-loading`,
	subscriptionsError: `${P}-subscriptions-error`,
	subscriptionsRetry: `${P}-subscriptions-retry`,
	subscriptionsActionError: `${P}-subscriptions-action-error`,
	addSubscription: `${P}-add-subscription`,
	subscription: (id: string) => `${P}-subscription-${id}`,
	subscriptionName: `${P}-subscription-name`,
	subscriptionAmount: `${P}-subscription-amount`,
	subscriptionSchedule: `${P}-subscription-schedule`,
	subscriptionNextDue: `${P}-subscription-next-due`,
	subscriptionDueSoon: `${P}-subscription-due-soon`,
	cancelledToggle: `${P}-subscriptions-cancelled-toggle`,
} as const
