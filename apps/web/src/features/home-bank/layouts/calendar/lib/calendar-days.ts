import type { BankAccount, Currency, Month } from '@my-time/contracts'
import { addDays, format, parseISO } from 'date-fns'
import { monthOf } from '../../../lib/month'

/**
 * The day the panel shows: the picked one while its month is on screen;
 * otherwise today in today's month, or the 1st of any other month.
 */
export function shownDay(
	month: Month,
	picked: string | null,
	today: string,
): string {
	if (picked && monthOf(picked) === month) return picked
	if (monthOf(today) === month) return today
	return `${month}-01`
}

/** "2026-11-30" moved by `delta` days: shiftDay("2026-11-30", 1) → "2026-12-01". */
export function shiftDay(day: string, delta: number): string {
	return format(addDays(parseISO(day), delta), 'yyyy-MM-dd')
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

/** The chosen currency while an account still uses it, else the default account's. */
export function gridCurrency(
	chosen: Currency | null,
	currencies: readonly Currency[],
): Currency {
	if (chosen && currencies.includes(chosen)) return chosen
	return currencies[0] ?? 'EUR'
}

/** The panel's heading: long beside the grid, short on a phone. */
export function dayTitle(day: string, today: string) {
	const date = parseISO(day)
	const short = format(date, 'EEE d MMM')
	if (day === today)
		return {
			long: `Today, ${format(date, 'EEEE d MMMM')}`,
			short: `Today · ${short}`,
		}
	if (day === shiftDay(today, -1))
		return {
			long: `Yesterday, ${format(date, 'EEEE d MMMM')}`,
			short: `Yesterday · ${short}`,
		}
	return { long: format(date, 'EEEE d MMMM'), short }
}

/** "Add to today", "Add to yesterday", "Add to Tue 24 Nov". */
export function addTitle(day: string, today: string): string {
	if (day === today) return 'Add to today'
	if (day === shiftDay(today, -1)) return 'Add to yesterday'
	return `Add to ${format(parseISO(day), 'EEE d MMM')}`
}
