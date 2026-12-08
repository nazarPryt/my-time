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

export interface CalendarDay {
	/** "2026-12-04" */
	date: string
	/** 1–31 */
	dayOfMonth: number
	total: number
	today: boolean
	/** After today: nothing can have been logged yet. */
	future: boolean
	goalReached: boolean
	/** `total` as a share of the goal, at most 1. */
	progress: number
}

/** Monday to Sunday; null fills the days before the 1st and after the month's last day. */
export type CalendarWeek = (CalendarDay | null)[]

interface Options {
	/** "2026-12" */
	month: string
	/** Daily totals from `/workout/progress`; a day that isn't listed counts as 0. */
	days: readonly { date: string; total: number }[]
	goalReps: number
	/** "2026-12-07" in the account's timezone. */
	today: string
}

function toDay(
	date: Date,
	totals: Map<string, number>,
	goalReps: number,
	today: string,
): CalendarDay {
	const iso = format(date, 'yyyy-MM-dd')
	const total = totals.get(iso) ?? 0
	return {
		date: iso,
		dayOfMonth: getDate(date),
		total,
		today: iso === today,
		future: iso > today,
		goalReached: goalReps > 0 && total >= goalReps,
		progress: goalReps > 0 ? Math.min(total / goalReps, 1) : 0,
	}
}

/** The month as Monday-to-Sunday weeks, each day with its push-ups. */
export function buildMonthCalendar({
	month,
	days,
	goalReps,
	today,
}: Options): CalendarWeek[] {
	const first = startOfMonth(parse(month, 'yyyy-MM', new Date()))
	const totals = new Map(days.map((d) => [d.date, d.total]))

	const cells = eachDayOfInterval({
		start: startOfWeek(first, WEEK),
		end: endOfWeek(endOfMonth(first), WEEK),
	}).map((date) => {
		if (format(date, 'yyyy-MM') !== month) return null
		return toDay(date, totals, goalReps, today)
	})

	const weeks: CalendarWeek[] = []
	for (let start = 0; start < cells.length; start += 7) {
		weeks.push(cells.slice(start, start + 7))
	}
	return weeks
}
