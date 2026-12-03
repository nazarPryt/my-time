import type {
	BankAccount,
	BankTransaction,
	Currency,
	Month,
} from '@my-time/contracts'
import {
	eachDayOfInterval,
	endOfMonth,
	endOfWeek,
	format,
	getDate,
	parse,
	startOfMonth,
	startOfWeek,
} from 'date-fns'

const WEEK = { weekStartsOn: 1 } as const

/** The faintest tint a day with any spending gets, so a small day still shows. */
export const HEAT_MIN = 0.08
/** The tint of the month's biggest day. */
export const HEAT_MAX = 0.5
/** Category dots a day shows at most. */
export const MAX_DOTS = 3

export interface CurrencyAmount {
	currency: Currency
	minor: number
}

export interface CalendarDay {
	/** "2026-11-24" */
	date: string
	/** 1–31 */
	dayOfMonth: number
	/** False for the days of the previous and next month that fill the first and last week. */
	inMonth: boolean
	today: boolean
	future: boolean
	/** The day's entries, in the order they came in; none for days outside the month. */
	transactions: BankTransaction[]
	/** Expenses per currency, in the order first seen. */
	spent: CurrencyAmount[]
	/** Income per currency, in the order first seen. */
	income: CurrencyAmount[]
	/** Expenses in the grid's currency. */
	spentMinor: number
	/** 0 for no spending in the grid's currency, otherwise HEAT_MIN–HEAT_MAX. */
	heat: number
	/** Up to MAX_DOTS expense categories, first seen first; null is an entry without one. */
	categoryIds: (string | null)[]
}

export interface CalendarWeek {
	/** Monday first. */
	days: CalendarDay[]
	/** Expenses in the grid's currency on the week's days of this month. */
	spentMinor: number
}

export interface MonthGrid {
	weeks: CalendarWeek[]
	/** Days of the month up to today with nothing recorded. */
	emptyDays: number
	/** Days of the month up to today; 0 while the month is still ahead. */
	pastDays: number
}

interface Options {
	month: Month
	transactions: readonly BankTransaction[]
	accounts: readonly BankAccount[]
	/** The currency the tint, the cell amounts and the week totals use. */
	currency: Currency
	/** "2026-11-26" */
	today: string
}

/**
 * The tint of a day that spent `spentMinor` when the month's biggest day spent
 * `maxMinor`. A square root, so ordinary days still show next to rent day.
 */
export function heatFor(spentMinor: number, maxMinor: number): number {
	if (spentMinor <= 0 || maxMinor <= 0) return 0
	const share = Math.min(1, spentMinor / maxMinor)
	return HEAT_MIN + (HEAT_MAX - HEAT_MIN) * Math.sqrt(share)
}

function add(list: CurrencyAmount[], currency: Currency, minor: number) {
	const entry = list.find((item) => item.currency === currency)
	if (entry) entry.minor += minor
	else list.push({ currency, minor })
}

function emptyDay(date: Date, month: Month, today: string): CalendarDay {
	const iso = format(date, 'yyyy-MM-dd')
	return {
		date: iso,
		dayOfMonth: getDate(date),
		inMonth: iso.startsWith(month),
		today: iso === today,
		future: iso > today,
		transactions: [],
		spent: [],
		income: [],
		spentMinor: 0,
		heat: 0,
		categoryIds: [],
	}
}

function record(
	day: CalendarDay,
	transaction: BankTransaction,
	currency: Currency | undefined,
) {
	day.transactions.push(transaction)
	if (
		transaction.kind === 'expense' &&
		day.categoryIds.length < MAX_DOTS &&
		!day.categoryIds.includes(transaction.categoryId)
	)
		day.categoryIds.push(transaction.categoryId)
	// An entry whose account is gone counts in no total.
	if (!currency) return
	const side = transaction.kind === 'income' ? day.income : day.spent
	add(side, currency, transaction.amountMinor)
}

/** The month as Monday-to-Sunday weeks, with each day's entries, totals and tint. */
export function buildMonthGrid({
	month,
	transactions,
	accounts,
	currency,
	today,
}: Options): MonthGrid {
	const first = startOfMonth(parse(month, 'yyyy-MM', new Date()))
	const days = eachDayOfInterval({
		start: startOfWeek(first, WEEK),
		end: endOfWeek(endOfMonth(first), WEEK),
	}).map((date) => emptyDay(date, month, today))

	const byDate = new Map(days.filter((d) => d.inMonth).map((d) => [d.date, d]))
	const currencyOf = new Map(accounts.map((a) => [a.id, a.currency]))
	for (const transaction of transactions) {
		const day = byDate.get(transaction.occurredOn)
		if (day) record(day, transaction, currencyOf.get(transaction.accountId))
	}

	for (const day of days)
		day.spentMinor = day.spent.find((s) => s.currency === currency)?.minor ?? 0
	const maxMinor = Math.max(0, ...days.map((d) => d.spentMinor))
	for (const day of days) day.heat = heatFor(day.spentMinor, maxMinor)

	const weeks: CalendarWeek[] = []
	for (let start = 0; start < days.length; start += 7) {
		const week = days.slice(start, start + 7)
		weeks.push({
			days: week,
			spentMinor: week.reduce((sum, d) => sum + d.spentMinor, 0),
		})
	}

	const past = days.filter((d) => d.inMonth && !d.future)
	return {
		weeks,
		emptyDays: past.filter((d) => d.transactions.length === 0).length,
		pastDays: past.length,
	}
}

/** One day of the grid, or undefined when it isn't in the grid's month. */
export function findDay(
	grid: MonthGrid,
	date: string,
): CalendarDay | undefined {
	for (const week of grid.weeks) {
		const day = week.days.find((d) => d.date === date && d.inMonth)
		if (day) return day
	}
	return undefined
}
