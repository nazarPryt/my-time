import { monthIn, todayIn } from '@my-time/client-features/time-zone'
import type { Month } from '@my-time/contracts'
import { addMonths, format, parse, parseISO, subDays } from 'date-fns'

const MONTH = 'yyyy-MM'
const DAY = 'yyyy-MM-dd'

// "Today" is the account's (`useAccountTimeZone`), as on the API, so a
// Telegram entry and one made here land on the same day.

export function currentMonth(timeZone: string, now = new Date()): Month {
	return monthIn(timeZone, now)
}

export function todayIso(timeZone: string, now = new Date()): string {
	return todayIn(timeZone, now)
}

/** "2026-11-24" → "2026-11-23". */
export function dayBefore(day: string): string {
	return format(subDays(parseISO(day), 1), DAY)
}

/** "2026-11" moved by `delta` months: shiftMonth("2026-01", -1) → "2025-12". */
export function shiftMonth(month: Month, delta: number): Month {
	return format(addMonths(parse(month, MONTH, new Date()), delta), MONTH)
}

/** "2026-11" → "November 2026". */
export function formatMonth(month: Month): string {
	return format(parse(month, MONTH, new Date()), 'LLLL yyyy')
}

/** "2026-11-24" → "Tue, 24 Nov". */
export function formatDay(day: string): string {
	return format(parse(day, DAY, new Date()), 'EEE, d MMM')
}

/** The month a day belongs to: "2026-11-24" → "2026-11". */
export function monthOf(day: string): Month {
	return day.slice(0, 7)
}
