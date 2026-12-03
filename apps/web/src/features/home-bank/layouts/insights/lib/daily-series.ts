import type { BankTransaction, Currency, Month } from '@my-time/contracts'
import { eachDayOfInterval, endOfMonth, format, getDate, parse } from 'date-fns'

export interface DayPoint {
	/** "2026-11-24" */
	day: string
	/** 24 */
	dayOfMonth: number
	spentMinor: number
	incomeMinor: number
	/** After today: nothing could have happened yet. */
	future: boolean
}

export interface DailySeries {
	days: DayPoint[]
	/** The most spent on one day; 0 when nothing was spent. */
	maxSpentMinor: number
	/** The first day with the most spent; null when nothing was spent. */
	peakDay: string | null
}

/** Money in and out of accounts in `currency`, one point per day of `month`. */
export function dailySeries(
	month: Month,
	today: string,
	transactions: readonly BankTransaction[],
	currencyOf: ReadonlyMap<string, Currency>,
	currency: Currency,
): DailySeries {
	const start = parse(month, 'yyyy-MM', new Date())
	const days = eachDayOfInterval({ start, end: endOfMonth(start) }).map(
		(date): DayPoint => {
			const day = format(date, 'yyyy-MM-dd')
			return {
				day,
				dayOfMonth: getDate(date),
				spentMinor: 0,
				incomeMinor: 0,
				future: day > today,
			}
		},
	)
	const byDay = new Map(days.map((point) => [point.day, point]))

	for (const t of transactions) {
		const point = byDay.get(t.occurredOn)
		if (!point || currencyOf.get(t.accountId) !== currency) continue
		if (t.kind === 'expense') point.spentMinor += t.amountMinor
		else point.incomeMinor += t.amountMinor
	}

	let peak: DayPoint | null = null
	for (const point of days) {
		if (point.spentMinor > (peak?.spentMinor ?? 0)) peak = point
	}

	return {
		days,
		maxSpentMinor: peak?.spentMinor ?? 0,
		peakDay: peak?.day ?? null,
	}
}

/**
 * Bar height for `minor` on a square-root scale, so one rent payment doesn't
 * flatten every other day. 0 → 0, `max` → `height`.
 */
export function sqrtScale(minor: number, max: number, height: number): number {
	if (max <= 0 || minor <= 0) return 0
	return Math.sqrt(Math.min(minor, max) / max) * height
}

/** The days the x axis names: the 1st, every week after, and the last. */
export function axisDays(daysInMonth: number): number[] {
	return [1, 8, 15, 22, daysInMonth]
}
