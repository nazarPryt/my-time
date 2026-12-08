import { TZDate } from '@date-fns/tz'
import { addDays, addMonths, format, startOfDay, subDays } from 'date-fns'

// The only API code that knows calendar days. Every function takes the
// account's timezone (getUserTimeZone), never the server's clock, and returns
// plain Dates: a TZDate would serialize with an offset instead of UTC.

const DATE = 'yyyy-MM-dd'

/** A calendar day: its "yyyy-MM-dd" date and its instants [start, end). */
export type CalendarDay = { date: string; start: Date; end: Date }

function plain(date: Date): Date {
	return new Date(date.getTime())
}

function dayFrom(start: TZDate): CalendarDay {
	return {
		date: format(start, DATE),
		start: plain(start),
		// Calendar arithmetic in the zone: 23 h and 25 h days on DST changes.
		end: plain(addDays(start, 1)),
	}
}

/** The day `now` falls on in `timeZone`. */
export function dayFor(timeZone: string, now: Date): CalendarDay {
	return dayFrom(startOfDay(new TZDate(now, timeZone)))
}

/** "yyyy-MM-dd" of the day `instant` falls on in `timeZone`. */
export function dateKey(instant: Date, timeZone: string): string {
	return format(new TZDate(instant, timeZone), DATE)
}

/** The day `date` ("yyyy-MM-dd") is in `timeZone`. */
export function calendarDay(timeZone: string, date: string): CalendarDay {
	const [year, month, day] = date.split('-').map(Number)
	return dayFrom(new TZDate(year, month - 1, day, timeZone))
}

/** `count` days ending with today, most recent first. */
export function dayRange(
	timeZone: string,
	now: Date,
	count: number,
): CalendarDay[] {
	const today = startOfDay(new TZDate(now, timeZone))
	return Array.from({ length: count }, (_, i) => dayFrom(subDays(today, i)))
}

/** Month `month` (1-12) of `year` in `timeZone`, as [start, end). */
export function monthRange(
	timeZone: string,
	year: number,
	month: number,
): { start: Date; end: Date } {
	const start = new TZDate(year, month - 1, 1, timeZone)
	return { start: plain(start), end: plain(addMonths(start, 1)) }
}

/** "yyyy-MM" of the month `instant` falls in, in `timeZone`. */
export function monthKey(instant: Date, timeZone: string): string {
	return format(new TZDate(instant, timeZone), 'yyyy-MM')
}
