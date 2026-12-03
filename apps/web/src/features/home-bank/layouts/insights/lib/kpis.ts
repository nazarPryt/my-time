import type {
	BankCurrencyTotals,
	BankMonthSummary,
	BankTransaction,
	Currency,
	Month,
} from '@my-time/contracts'
import { getDate, getDaysInMonth, parse, parseISO } from 'date-fns'
import { monthOf } from '../../../lib/month'

/** The month's totals in `currency`; zeros when the summary has none. */
export function totalsIn(
	summary: BankMonthSummary | null | undefined,
	currency: Currency,
): BankCurrencyTotals {
	const totals = summary?.totals.find((t) => t.currency === currency)
	return totals ?? { currency, incomeMinor: 0, expenseMinor: 0, netMinor: 0 }
}

/**
 * The currencies the hero can show: those with money in or out this month,
 * `preferred` first. A quiet month shows `preferred` alone.
 */
export function monthCurrencies(
	summary: BankMonthSummary | null | undefined,
	preferred: Currency,
): Currency[] {
	const active = (summary?.totals ?? [])
		.filter((t) => t.incomeMinor > 0 || t.expenseMinor > 0)
		.map((t) => t.currency)
	if (active.length === 0) return [preferred]
	if (!active.includes(preferred)) return active
	return [preferred, ...active.filter((c) => c !== preferred)]
}

/**
 * Days "per day" divides by: every day of a past month, the days up to and
 * including today in this month, none in a month still to come.
 */
export function daysCounted(month: Month, today: string): number {
	const thisMonth = monthOf(today)
	if (month < thisMonth)
		return getDaysInMonth(parse(month, 'yyyy-MM', new Date()))
	if (month === thisMonth) return getDate(parseISO(today))
	return 0
}

/** Average spent per counted day, rounded to a minor unit; null with no days. */
export function perDayMinor(expenseMinor: number, days: number): number | null {
	if (days === 0) return null
	return Math.round(expenseMinor / days)
}

/** Whole-percent change from `previous` to `current`; null when there's nothing to compare with. */
export function changePercent(
	current: number,
	previous: number,
): number | null {
	if (previous === 0) return null
	return Math.round(((current - previous) / previous) * 100)
}

/** Spent as a whole percent of income; null with no income. */
export function spentShareOfIncome(totals: BankCurrencyTotals): number | null {
	if (totals.incomeMinor === 0) return null
	return Math.round((totals.expenseMinor / totals.incomeMinor) * 100)
}

/** How many income entries landed on accounts in `currency`. */
export function incomeCount(
	transactions: readonly BankTransaction[],
	currencyOf: ReadonlyMap<string, Currency>,
	currency: Currency,
): number {
	return transactions.filter(
		(t) => t.kind === 'income' && currencyOf.get(t.accountId) === currency,
	).length
}
