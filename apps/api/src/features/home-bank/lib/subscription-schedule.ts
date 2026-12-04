import type { BankSubscriptionUnit } from '@my-time/contracts'
import {
	addDays,
	addMonths,
	addWeeks,
	addYears,
	format,
	parseISO,
} from 'date-fns'

// The only place that knows subscription dates. Dates are "yyyy-MM-dd" in
// the API server's timezone (production pins TZ in docker-compose.prod.yml).

const DATE = 'yyyy-MM-dd'
const DUE_SOON_DAYS = 7
const DAYS_PER_YEAR = 365.25
const MONTHS_PER_YEAR = 12

export type SubscriptionSchedule = {
	unit: BankSubscriptionUnit
	every: number
}

const ADD: Record<BankSubscriptionUnit, (date: Date, amount: number) => Date> =
	{
		day: addDays,
		week: addWeeks,
		// date-fns clamps to the last day of a shorter month (31 Jan + 1 → 28 Feb),
		// and 29 Feb + 1 year to 28 Feb.
		month: addMonths,
		year: addYears,
	}

/** Today in the server's timezone. */
export function todayOn(now: Date = new Date()): string {
	return format(now, DATE)
}

export function addDaysOn(day: string, days: number): string {
	return format(addDays(parseISO(day), days), DATE)
}

/**
 * Occurrence k: the anchor plus k × every units, always counted from the
 * anchor, so a short month never moves later charges (31 Jan, 28 Feb, 31 Mar).
 */
export function occurrenceOn(
	anchorOn: string,
	schedule: SubscriptionSchedule,
	index: number,
): string {
	const add = ADD[schedule.unit]
	return format(add(parseISO(anchorOn), index * schedule.every), DATE)
}

/** Active and charged within the next 7 days, today included. */
export function isDueSoon(nextDueOn: string, today: string): boolean {
	return nextDueOn <= addDaysOn(today, DUE_SOON_DAYS)
}

const CHARGES_PER_YEAR: Record<
	BankSubscriptionUnit,
	(every: number) => number
> = {
	day: (every) => DAYS_PER_YEAR / every,
	week: (every) => DAYS_PER_YEAR / (7 * every),
	month: (every) => MONTHS_PER_YEAR / every,
	year: (every) => 1 / every,
}

/** amount × charges per year ÷ 12, unrounded: sum per currency, then round once. */
export function monthlyCost(
	amountMinor: number,
	schedule: SubscriptionSchedule,
): number {
	return (
		(amountMinor * CHARGES_PER_YEAR[schedule.unit](schedule.every)) /
		MONTHS_PER_YEAR
	)
}
