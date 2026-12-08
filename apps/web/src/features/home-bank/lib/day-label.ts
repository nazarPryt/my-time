import { differenceInCalendarDays, parseISO } from 'date-fns'
import { formatDay } from './month'

/** "Today", "Yesterday", or "Tue, 24 Nov". Both days are "yyyy-MM-dd". */
export function relativeDayLabel(day: string, today: string): string {
	const daysAgo = differenceInCalendarDays(parseISO(today), parseISO(day))
	if (daysAgo === 0) return 'Today'
	if (daysAgo === 1) return 'Yesterday'
	return formatDay(day)
}
