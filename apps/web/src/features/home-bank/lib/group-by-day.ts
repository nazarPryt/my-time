import type { BankAccount, BankTransaction, Currency } from '@my-time/contracts'

export interface DayTotal {
	currency: Currency
	/** Income minus expenses that day, in minor units. */
	netMinor: number
}

export interface DayGroup {
	/** "2026-11-24" */
	day: string
	/** In the order they came in. */
	transactions: BankTransaction[]
	/** One per currency used that day, in the order first seen. */
	totals: DayTotal[]
}

/** Newest day first. A transaction whose account is gone counts in no total. */
export function groupByDay(
	transactions: readonly BankTransaction[],
	accounts: readonly BankAccount[],
): DayGroup[] {
	const currencyOf = new Map(accounts.map((a) => [a.id, a.currency]))
	const groups = new Map<string, DayGroup>()

	for (const transaction of transactions) {
		let group = groups.get(transaction.occurredOn)
		if (!group) {
			group = { day: transaction.occurredOn, transactions: [], totals: [] }
			groups.set(transaction.occurredOn, group)
		}
		group.transactions.push(transaction)

		const currency = currencyOf.get(transaction.accountId)
		if (!currency) continue
		let total = group.totals.find((t) => t.currency === currency)
		if (!total) {
			total = { currency, netMinor: 0 }
			group.totals.push(total)
		}
		total.netMinor +=
			transaction.kind === 'income'
				? transaction.amountMinor
				: -transaction.amountMinor
	}

	return [...groups.values()].sort((a, b) => b.day.localeCompare(a.day))
}
