import type { BankAccount, Currency } from '@my-time/contracts'

export interface CurrencyBalance {
	currency: Currency
	totalMinor: number
}

export interface Balances {
	/** The default account's currency, shown big. */
	main: CurrencyBalance
	/** Every other currency, in the order the accounts come. */
	others: CurrencyBalance[]
}

/** What all accounts hold, per currency (no conversion). */
export function balances(accounts: readonly BankAccount[]): Balances {
	const totals = new Map<Currency, number>()
	for (const account of accounts)
		totals.set(
			account.currency,
			(totals.get(account.currency) ?? 0) + account.balanceMinor,
		)

	const mainCurrency =
		accounts.find((a) => a.isDefault)?.currency ??
		accounts[0]?.currency ??
		'EUR'
	const all = [...totals].map(([currency, totalMinor]) => ({
		currency,
		totalMinor,
	}))

	return {
		main: all.find((b) => b.currency === mainCurrency) ?? {
			currency: mainCurrency,
			totalMinor: 0,
		},
		others: all.filter((b) => b.currency !== mainCurrency),
	}
}

/** An account's part of its currency's total, 0–1; null when it can't be a part (other currency, or nothing positive to split). */
export function accountShare(
	account: BankAccount,
	main: CurrencyBalance,
): number | null {
	if (account.currency !== main.currency || main.totalMinor <= 0) return null
	return Math.min(1, Math.max(0, account.balanceMinor / main.totalMinor))
}
