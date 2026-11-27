import { db } from '@db'
import { bankAccounts, bankCategories, bankTransactions } from '@db/schema'
import type { BankTransactionKind, Currency } from '@my-time/contracts'
import { and, asc, desc, eq, gte, lt, type SQL, sql } from 'drizzle-orm'
import type { DbExecutor, NewBankTransactionRecord } from './types'

// Income adds to a balance, an expense subtracts from it.
const signedAmount = sql`case when ${bankTransactions.kind} = 'income' then ${bankTransactions.amountMinor} else -${bankTransactions.amountMinor} end`

export const bankAccountsRepository = {
	/** Accounts with their current balance, oldest first. */
	listWithBalances: async (userId: string, accountId?: string) => {
		const filters: SQL[] = [eq(bankAccounts.userId, userId)]
		if (accountId) filters.push(eq(bankAccounts.id, accountId))
		return db
			.select({
				account: bankAccounts,
				movedMinor: sql<number>`coalesce(sum(${signedAmount}), 0)`.mapWith(
					Number,
				),
			})
			.from(bankAccounts)
			.leftJoin(
				bankTransactions,
				eq(bankTransactions.accountId, bankAccounts.id),
			)
			.where(and(...filters))
			.groupBy(bankAccounts.id)
			.orderBy(asc(bankAccounts.createdAt), asc(bankAccounts.id))
	},

	findById: async (userId: string, id: string) => {
		const [account] = await db
			.select()
			.from(bankAccounts)
			.where(and(eq(bankAccounts.id, id), eq(bankAccounts.userId, userId)))
		return account ?? null
	},

	countByUser: async (userId: string, executor: DbExecutor = db) => {
		return executor.$count(bankAccounts, eq(bankAccounts.userId, userId))
	},

	/** Null when a unique index blocks it: the user already has that name. */
	create: async (
		values: {
			userId: string
			name: string
			currency: Currency
			openingBalanceMinor: number
			isDefault: boolean
		},
		executor: DbExecutor = db,
	) => {
		const [account] = await executor
			.insert(bankAccounts)
			.values(values)
			.onConflictDoNothing()
			.returning()
		return account ?? null
	},

	rename: async (userId: string, id: string, name: string) => {
		const [account] = await db
			.update(bankAccounts)
			.set({ name, updatedAt: new Date() })
			.where(and(eq(bankAccounts.id, id), eq(bankAccounts.userId, userId)))
			.returning()
		return account ?? null
	},

	delete: async (userId: string, id: string, executor: DbExecutor = db) => {
		const [account] = await executor
			.delete(bankAccounts)
			.where(and(eq(bankAccounts.id, id), eq(bankAccounts.userId, userId)))
			.returning()
		return account ?? null
	},

	/** Makes the user's oldest account the default one. */
	promoteOldestToDefault: async (userId: string, executor: DbExecutor) => {
		const [oldest] = await executor
			.select({ id: bankAccounts.id })
			.from(bankAccounts)
			.where(eq(bankAccounts.userId, userId))
			.orderBy(asc(bankAccounts.createdAt), asc(bankAccounts.id))
			.limit(1)
		if (!oldest) return
		await executor
			.update(bankAccounts)
			.set({ isDefault: true, updatedAt: new Date() })
			.where(eq(bankAccounts.id, oldest.id))
	},

	/** The currencies the user has accounts in, alphabetically. */
	listCurrencies: async (userId: string) => {
		const rows = await db
			.selectDistinct({ currency: bankAccounts.currency })
			.from(bankAccounts)
			.where(eq(bankAccounts.userId, userId))
			.orderBy(asc(bankAccounts.currency))
		return rows.map((row) => row.currency)
	},
}

export const bankCategoriesRepository = {
	listByUser: async (userId: string) => {
		return db
			.select()
			.from(bankCategories)
			.where(eq(bankCategories.userId, userId))
			.orderBy(asc(bankCategories.kind), asc(bankCategories.createdAt))
	},

	findById: async (userId: string, id: string) => {
		const [category] = await db
			.select()
			.from(bankCategories)
			.where(and(eq(bankCategories.id, id), eq(bankCategories.userId, userId)))
		return category ?? null
	},

	countByUser: async (userId: string, executor: DbExecutor = db) => {
		return executor.$count(bankCategories, eq(bankCategories.userId, userId))
	},

	/** Skips names the user already has; returns the rows actually inserted. */
	createMany: async (
		userId: string,
		categories: { name: string; kind: BankTransactionKind }[],
		executor: DbExecutor = db,
	) => {
		return executor
			.insert(bankCategories)
			.values(categories.map((category) => ({ ...category, userId })))
			.onConflictDoNothing()
			.returning()
	},
}

export const bankTransactionsRepository = {
	/** Newest first: by day, then by when it was entered. */
	listBetween: async (userId: string, from: string, to: string) => {
		return db
			.select()
			.from(bankTransactions)
			.where(
				and(
					eq(bankTransactions.userId, userId),
					gte(bankTransactions.occurredOn, from),
					lt(bankTransactions.occurredOn, to),
				),
			)
			.orderBy(
				desc(bankTransactions.occurredOn),
				desc(bankTransactions.createdAt),
				desc(bankTransactions.id),
			)
	},

	findById: async (userId: string, id: string) => {
		const [transaction] = await db
			.select()
			.from(bankTransactions)
			.where(
				and(eq(bankTransactions.id, id), eq(bankTransactions.userId, userId)),
			)
		return transaction ?? null
	},

	create: async (values: NewBankTransactionRecord) => {
		const [transaction] = await db
			.insert(bankTransactions)
			.values(values)
			.returning()
		if (!transaction) throw new Error('insert returned no row')
		return transaction
	},

	update: async (
		userId: string,
		id: string,
		values: Partial<
			Pick<
				NewBankTransactionRecord,
				| 'accountId'
				| 'categoryId'
				| 'kind'
				| 'amountMinor'
				| 'occurredOn'
				| 'note'
			>
		>,
	) => {
		const [transaction] = await db
			.update(bankTransactions)
			.set({ ...values, updatedAt: new Date() })
			.where(
				and(eq(bankTransactions.id, id), eq(bankTransactions.userId, userId)),
			)
			.returning()
		return transaction ?? null
	},

	delete: async (userId: string, id: string) => {
		const [transaction] = await db
			.delete(bankTransactions)
			.where(
				and(eq(bankTransactions.id, id), eq(bankTransactions.userId, userId)),
			)
			.returning()
		return transaction ?? null
	},

	/** Income and expense totals per account currency for [from, to). */
	sumByCurrencyBetween: async (userId: string, from: string, to: string) => {
		return db
			.select({
				currency: bankAccounts.currency,
				kind: bankTransactions.kind,
				totalMinor: sql<number>`sum(${bankTransactions.amountMinor})`.mapWith(
					Number,
				),
			})
			.from(bankTransactions)
			.innerJoin(bankAccounts, eq(bankAccounts.id, bankTransactions.accountId))
			.where(
				and(
					eq(bankTransactions.userId, userId),
					gte(bankTransactions.occurredOn, from),
					lt(bankTransactions.occurredOn, to),
				),
			)
			.groupBy(bankAccounts.currency, bankTransactions.kind)
	},
}
