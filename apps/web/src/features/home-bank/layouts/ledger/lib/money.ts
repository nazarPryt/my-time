import type {
	BankAccount,
	BankCurrencyTotals,
	Currency,
} from '@my-time/contracts'
import { formatSignedMoney } from '../../../lib/format-money'

/** A day's or a month's net with its sign: "+€12.50", "-€3.00". */
export function formatNet(minor: number, currency: Currency): string {
	return formatSignedMoney(
		minor < 0 ? 'expense' : 'income',
		Math.abs(minor),
		currency,
	)
}

/** The short sign in front of the amount field: "€", "₴", "zł". */
export function currencySymbol(currency: Currency, locale?: string): string {
	const parts = new Intl.NumberFormat(locale, {
		style: 'currency',
		currency,
		currencyDisplay: 'narrowSymbol',
	}).formatToParts(0)
	return parts.find((part) => part.type === 'currency')?.value ?? currency
}

/** The month's totals of the currencies that had money in or out. */
export function activeTotals(
	totals: readonly BankCurrencyTotals[],
): BankCurrencyTotals[] {
	return totals.filter((t) => t.incomeMinor !== 0 || t.expenseMinor !== 0)
}

export interface BalanceTotal {
	currency: Currency
	minor: number
}

/** What the accounts hold together, one sum per currency in the order first seen. */
export function balanceTotals(
	accounts: readonly BankAccount[],
): BalanceTotal[] {
	const totals = new Map<Currency, number>()
	for (const account of accounts)
		totals.set(
			account.currency,
			(totals.get(account.currency) ?? 0) + account.balanceMinor,
		)
	return [...totals].map(([currency, minor]) => ({ currency, minor }))
}
