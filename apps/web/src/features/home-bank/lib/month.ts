import type { Month } from '@my-time/contracts'
import { addMonths, format, parse } from 'date-fns'

const MONTH = 'yyyy-MM'
const DAY = 'yyyy-MM-dd'

export function currentMonth(now = new Date()): Month {
	return format(now, MONTH)
}

export function todayIso(now = new Date()): string {
	return format(now, DAY)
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
