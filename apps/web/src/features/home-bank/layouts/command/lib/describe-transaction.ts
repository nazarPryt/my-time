import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { formatSignedMoney } from '../../../lib/format-money'

/** "Groceries −€12.50", for toasts. */
export function describeTransaction(
	transaction: BankTransaction,
	categories: readonly BankCategory[],
	accounts: readonly BankAccount[],
): string {
	const category = categories.find((c) => c.id === transaction.categoryId)
	const account = accounts.find((a) => a.id === transaction.accountId)
	const name = category?.name ?? 'transaction'
	if (!account) return name
	return `${name} ${formatSignedMoney(transaction.kind, transaction.amountMinor, account.currency)}`
}
