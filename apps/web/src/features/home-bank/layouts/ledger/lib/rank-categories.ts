import type {
	BankCategory,
	BankTransaction,
	BankTransactionKind,
} from '@my-time/contracts'

/** The categories of `kind`, most used in `transactions` first; ties keep their order. */
export function rankCategories(
	categories: readonly BankCategory[],
	kind: BankTransactionKind,
	transactions: readonly BankTransaction[],
): BankCategory[] {
	const uses = new Map<string, number>()
	for (const transaction of transactions) {
		if (!transaction.categoryId) continue
		uses.set(
			transaction.categoryId,
			(uses.get(transaction.categoryId) ?? 0) + 1,
		)
	}

	return categories
		.filter((category) => category.kind === kind)
		.sort((a, b) => (uses.get(b.id) ?? 0) - (uses.get(a.id) ?? 0))
}
