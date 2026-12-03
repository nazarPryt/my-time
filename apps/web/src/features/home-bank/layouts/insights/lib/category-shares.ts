import type {
	BankCategory,
	BankTransaction,
	Currency,
} from '@my-time/contracts'

/** The key of spending whose category was deleted. Category ids are UUIDs, so it can't clash. */
export const UNCATEGORISED = 'uncategorised'

export interface CategoryShare {
	/** The category's id, or UNCATEGORISED. */
	key: string
	/** Null for UNCATEGORISED. */
	category: BankCategory | null
	minor: number
	/** How many expenses. */
	count: number
	/** Of all spending in the currency, 0–1. */
	share: number
}

/** The key a transaction filters under in "Where it went". */
export function categoryKey(transaction: BankTransaction): string {
	return transaction.categoryId ?? UNCATEGORISED
}

/** Spending in `currency` per category, biggest first (ties by name). */
export function categoryShares(
	transactions: readonly BankTransaction[],
	categories: readonly BankCategory[],
	currencyOf: ReadonlyMap<string, Currency>,
	currency: Currency,
): CategoryShare[] {
	const byId = new Map(categories.map((c) => [c.id, c]))
	const rows = new Map<string, CategoryShare>()
	let total = 0

	for (const t of transactions) {
		if (t.kind !== 'expense' || currencyOf.get(t.accountId) !== currency)
			continue
		const key = categoryKey(t)
		let row = rows.get(key)
		if (!row) {
			row = {
				key,
				category: (t.categoryId && byId.get(t.categoryId)) || null,
				minor: 0,
				count: 0,
				share: 0,
			}
			rows.set(key, row)
		}
		row.minor += t.amountMinor
		row.count += 1
		total += t.amountMinor
	}

	return [...rows.values()]
		.map((row) => ({ ...row, share: total > 0 ? row.minor / total : 0 }))
		.sort(
			(a, b) =>
				b.minor - a.minor ||
				(a.category?.name ?? '').localeCompare(b.category?.name ?? ''),
		)
}

/** "65%"; a sliver that rounds to 0 reads "<1%". */
export function formatShare(share: number): string {
	const percent = Math.round(share * 100)
	if (percent === 0 && share > 0) return '<1%'
	return `${percent}%`
}
