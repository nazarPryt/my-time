import type { BankSubscriptionUnit } from '@my-time/contracts'
import { dateKey } from '@shared/time-zone'
import {
	addDays,
	addMonths,
	addWeeks,
	addYears,
	differenceInCalendarDays,
	format,
	parseISO,
} from 'date-fns'

// The only place that knows subscription dates. Dates are "yyyy-MM-dd"
// calendar dates; only `todayOn` needs a timezone, the account's.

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

/** Today in the account's timezone. */
export function todayOn(timeZone: string, now: Date = new Date()): string {
	return dateKey(now, timeZone)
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

/** Whole days from `today` to `day`; 0 when it is today. */
export function daysBetween(today: string, day: string): number {
	return differenceInCalendarDays(parseISO(day), parseISO(today))
}

/** Up to `max` charges from occurrence `fromIndex` on, until `untilOn` (inclusive). */
export function upcomingOn(
	anchorOn: string,
	schedule: SubscriptionSchedule,
	fromIndex: number,
	untilOn: string,
	max: number,
): string[] {
	const days: string[] = []
	for (let k = fromIndex; days.length < max; k++) {
		const day = occurrenceOn(anchorOn, schedule, k)
		if (day > untilOn) break
		days.push(day)
	}
	return days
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
