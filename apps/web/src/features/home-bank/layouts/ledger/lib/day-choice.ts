import { format, parseISO, subDays } from 'date-fns'

/** Which day chip is on: Today, Yesterday, or a day picked from the calendar. */
export type DayChoice = 'today' | 'yesterday' | 'picked'

/** "2026-11-26" → "2026-11-25". */
export function dayBefore(day: string): string {
	return format(subDays(parseISO(day), 1), 'yyyy-MM-dd')
}

export function dayChoice(day: string, today: string): DayChoice {
	if (day === today) return 'today'
	if (day === dayBefore(today)) return 'yesterday'
	return 'picked'
}
