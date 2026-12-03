import type { BankTransaction } from '@my-time/contracts'
import { categoryKey } from './category-shares'

export interface ListFilters {
	/** A category's id or UNCATEGORISED; null shows every category. */
	categoryKey: string | null
	/** "2026-11-24"; null shows every day. */
	day: string | null
}

export const NO_FILTERS: ListFilters = { categoryKey: null, day: null }

export function filterTransactions(
	transactions: readonly BankTransaction[],
	filters: ListFilters,
): BankTransaction[] {
	return transactions.filter(
		(t) =>
			(filters.categoryKey === null ||
				categoryKey(t) === filters.categoryKey) &&
			(filters.day === null || t.occurredOn === filters.day),
	)
}
