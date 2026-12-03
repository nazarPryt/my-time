import type {
	BankAccount,
	BankCategory,
	BankTransaction,
	BankTransactionKind,
} from '@my-time/contracts'

/** The All / Out / In switch above the list. */
export type KindFilter = 'all' | BankTransactionKind

export interface LedgerFilter {
	/** Words to find in the note, the category or the account. */
	query: string
	kind: KindFilter
}

interface Names {
	accounts: readonly BankAccount[]
	categories: readonly BankCategory[]
}

/** The transactions that match every word of the query and the kind, in the same order. */
export function filterTransactions(
	transactions: readonly BankTransaction[],
	{ query, kind }: LedgerFilter,
	{ accounts, categories }: Names,
): BankTransaction[] {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean)
	const accountName = new Map(accounts.map((a) => [a.id, a.name]))
	const categoryName = new Map(categories.map((c) => [c.id, c.name]))

	return transactions.filter((transaction) => {
		if (kind !== 'all' && transaction.kind !== kind) return false
		if (words.length === 0) return true
		const text = [
			transaction.note,
			transaction.categoryId && categoryName.get(transaction.categoryId),
			accountName.get(transaction.accountId),
		]
			.filter(Boolean)
			.join(' ')
			.toLowerCase()
		return words.every((word) => text.includes(word))
	})
}
