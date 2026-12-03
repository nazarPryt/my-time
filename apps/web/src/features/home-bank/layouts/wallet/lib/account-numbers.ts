import type {
	BankAccount,
	BankCategory,
	BankTransaction,
	Currency,
} from '@my-time/contracts'

/** Money in and out, in minor units of one currency. */
export interface MoneyFlow {
	incomeMinor: number
	expenseMinor: number
}

export interface CurrencyFlow extends MoneyFlow {
	currency: Currency
}

export interface CategorySpend {
	/** Null for transactions whose category was deleted. */
	categoryId: string | null
	category: BankCategory | undefined
	minor: number
}

export interface CurrencyBalance {
	currency: Currency
	minor: number
}

/** The account's transactions, or all of them when no account is chosen. */
export function ofAccount(
	transactions: readonly BankTransaction[],
	accountId: string | null,
): BankTransaction[] {
	if (accountId === null) return [...transactions]
	return transactions.filter((t) => t.accountId === accountId)
}

/** Only the transactions of accounts in `currency`. */
export function inCurrency(
	transactions: readonly BankTransaction[],
	accounts: readonly BankAccount[],
	currency: Currency,
): BankTransaction[] {
	const ids = new Set(
		accounts.filter((a) => a.currency === currency).map((a) => a.id),
	)
	return transactions.filter((t) => ids.has(t.accountId))
}

/** In and out of transactions that share one currency. */
export function moneyFlow(transactions: readonly BankTransaction[]): MoneyFlow {
	let incomeMinor = 0
	let expenseMinor = 0
	for (const t of transactions) {
		if (t.kind === 'income') incomeMinor += t.amountMinor
		else expenseMinor += t.amountMinor
	}
	return { incomeMinor, expenseMinor }
}

/** The accounts' currencies, the default account's first. */
export function accountCurrencies(
	accounts: readonly BankAccount[],
): Currency[] {
	const ordered = [...accounts].sort(
		(a, b) => Number(b.isDefault) - Number(a.isDefault),
	)
	return [...new Set(ordered.map((a) => a.currency))]
}

/** In and out per currency, only currencies money moved in; default account's currency first. */
export function flowByCurrency(
	transactions: readonly BankTransaction[],
	accounts: readonly BankAccount[],
): CurrencyFlow[] {
	return accountCurrencies(accounts)
		.map((currency) => ({
			currency,
			...moneyFlow(inCurrency(transactions, accounts, currency)),
		}))
		.filter((flow) => flow.incomeMinor > 0 || flow.expenseMinor > 0)
}

/** Expense categories by money spent, the biggest first. Pass one currency's transactions. */
export function topSpending(
	transactions: readonly BankTransaction[],
	categories: readonly BankCategory[],
	limit = 4,
): CategorySpend[] {
	const byCategory = new Map<string | null, CategorySpend>()
	for (const t of transactions) {
		if (t.kind !== 'expense') continue
		let row = byCategory.get(t.categoryId)
		if (!row) {
			row = {
				categoryId: t.categoryId,
				category: categories.find((c) => c.id === t.categoryId),
				minor: 0,
			}
			byCategory.set(t.categoryId, row)
		}
		row.minor += t.amountMinor
	}
	return [...byCategory.values()]
		.sort((a, b) => b.minor - a.minor)
		.slice(0, limit)
}

/** What all accounts hold, one total per currency, the default account's first. */
export function balancesByCurrency(
	accounts: readonly BankAccount[],
): CurrencyBalance[] {
	return accountCurrencies(accounts).map((currency) => ({
		currency,
		minor: accounts
			.filter((a) => a.currency === currency)
			.reduce((sum, a) => sum + a.balanceMinor, 0),
	}))
}

/**
 * True when the account surely has transactions: some in the month on screen,
 * or a balance that moved from its opening one. The API still has the last
 * word: it refuses (409) to delete any account with transactions.
 */
export function surelyHasTransactions(
	account: BankAccount,
	monthTransactions: readonly BankTransaction[],
): boolean {
	if (account.balanceMinor !== account.openingBalanceMinor) return true
	return monthTransactions.some((t) => t.accountId === account.id)
}
