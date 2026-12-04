import type {
	BankSubscription,
	BankSubscriptionMonthlyCost,
	Currency,
} from '@my-time/contracts'

/** Segment colours, in order of cost; repeats after the last. */
const COLORS = [
	'oklch(0.7 0.17 295)',
	'oklch(0.76 0.13 230)',
	'oklch(0.8 0.15 75)',
	'oklch(0.72 0.17 40)',
	'oklch(0.79 0.16 150)',
	'oklch(0.74 0.14 350)',
	'oklch(0.78 0.11 195)',
] as const

export interface SubscriptionShare {
	subscription: BankSubscription
	/** Its part of its currency's monthly cost, 0–1. */
	share: number
	color: string
}

export interface SubscriptionShares {
	/** The currency with the largest monthly cost, drawn as the bar. */
	main: BankSubscriptionMonthlyCost | null
	/** The other currencies' totals, shown as one line each. */
	others: BankSubscriptionMonthlyCost[]
	/** Every active subscription, most expensive per month first, sharing within its currency. */
	rows: SubscriptionShare[]
	/** The bar's segments: the main currency's rows. */
	bar: SubscriptionShare[]
}

/** Uses the API's per-subscription monthly cost; no date or cost rules here. */
export function subscriptionShares(
	active: BankSubscription[],
	costs: BankSubscriptionMonthlyCost[],
): SubscriptionShares {
	const main = costs.reduce<BankSubscriptionMonthlyCost | null>(
		(best, cost) =>
			!best || cost.amountMinor > best.amountMinor ? cost : best,
		null,
	)
	const totals = new Map<Currency, number>()
	for (const s of active)
		totals.set(s.currency, (totals.get(s.currency) ?? 0) + s.monthlyCostMinor)

	const rows = [...active]
		.sort((a, b) => b.monthlyCostMinor - a.monthlyCostMinor)
		.map((subscription, index) => {
			const total = totals.get(subscription.currency) ?? 0
			return {
				subscription,
				share: total > 0 ? subscription.monthlyCostMinor / total : 0,
				color: COLORS[index % COLORS.length] ?? COLORS[0],
			}
		})

	return {
		main,
		others: costs.filter((c) => c.currency !== main?.currency),
		rows,
		bar: rows.filter((r) => r.subscription.currency === main?.currency),
	}
}
