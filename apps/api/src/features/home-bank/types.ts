import type { db } from '@db'
import type {
	bankAccounts,
	bankCategories,
	bankSubscriptions,
	bankTransactions,
} from '@db/schema'

export type BankAccountRecord = typeof bankAccounts.$inferSelect
export type BankCategoryRecord = typeof bankCategories.$inferSelect
export type BankTransactionRecord = typeof bankTransactions.$inferSelect
export type NewBankTransactionRecord = typeof bankTransactions.$inferInsert
export type BankSubscriptionRecord = typeof bankSubscriptions.$inferSelect
export type NewBankSubscriptionRecord = typeof bankSubscriptions.$inferInsert

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/** The plain connection or an open transaction: repository calls accept both. */
export type DbExecutor = typeof db | Transaction
