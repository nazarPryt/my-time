import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import type {
	BankAccountRecord,
	BankCategoryRecord,
	BankTransactionRecord,
} from '../types'

export function toAccountResponse(
	account: BankAccountRecord,
	movedMinor: number,
): BankAccount {
	return {
		id: account.id,
		name: account.name,
		currency: account.currency,
		openingBalanceMinor: account.openingBalanceMinor,
		balanceMinor: account.openingBalanceMinor + movedMinor,
		isDefault: account.isDefault,
		createdAt: account.createdAt.toISOString(),
	}
}

export function toCategoryResponse(category: BankCategoryRecord): BankCategory {
	return { id: category.id, name: category.name, kind: category.kind }
}

export function toTransactionResponse(
	transaction: BankTransactionRecord,
): BankTransaction {
	return {
		id: transaction.id,
		accountId: transaction.accountId,
		categoryId: transaction.categoryId,
		kind: transaction.kind,
		amountMinor: transaction.amountMinor,
		occurredOn: transaction.occurredOn,
		note: transaction.note,
		source: transaction.source,
		subscriptionId: transaction.subscriptionId,
		createdAt: transaction.createdAt.toISOString(),
	}
}
