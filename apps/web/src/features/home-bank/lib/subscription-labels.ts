import type {
	BankSubscriptionMonthlyCost,
	BankSubscriptionUnit,
} from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import { formatMoney } from './format-money'

const UNIT_NAMES: Record<BankSubscriptionUnit, [string, string]> = {
	day: ['day', 'days'],
	week: ['week', 'weeks'],
	month: ['month', 'months'],
	year: ['year', 'years'],
}

/** "Every month", "Every 3 months". */
export function scheduleLabel(unit: BankSubscriptionUnit, every: number) {
	const [one, many] = UNIT_NAMES[unit]
	if (every === 1) return `Every ${one}`
	return `Every ${every} ${many}`
}

/** The unit's name for the "every N …" select: "months" after 3, "month" after 1. */
export function unitName(unit: BankSubscriptionUnit, every: number) {
	const [one, many] = UNIT_NAMES[unit]
	return every === 1 ? one : many
}

/** "≈ €25.00 + $3.33 / month"; null when nothing is active. */
export function monthlyCostLabel(
	costs: BankSubscriptionMonthlyCost[],
): string | null {
	if (costs.length === 0) return null
	const amounts = costs.map((c) => formatMoney(c.amountMinor, c.currency))
	return `≈ ${amounts.join(' + ')} / month`
}

/** "2027-01-03" → "3 Jan 2027". */
export function formatDueDay(day: string): string {
	return format(parseISO(day), 'd MMM yyyy')
}

/** "Today", "Tomorrow", "In 5 days" from the API's `daysUntilDue`. */
export function dueInLabel(daysUntilDue: number): string {
	if (daysUntilDue <= 0) return 'Today'
	if (daysUntilDue === 1) return 'Tomorrow'
	return `In ${daysUntilDue} days`
}

/** "3 Dec" for a compact date. */
export function formatShortDay(day: string): string {
	return format(parseISO(day), 'd MMM')
}
