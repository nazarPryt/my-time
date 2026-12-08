import { dayBefore } from '../../../lib/month'

export { dayBefore }

/** Which day chip is on: Today, Yesterday, or a day picked from the calendar. */
export type DayChoice = 'today' | 'yesterday' | 'picked'

export function dayChoice(day: string, today: string): DayChoice {
	if (day === today) return 'today'
	if (day === dayBefore(today)) return 'yesterday'
	return 'picked'
}
