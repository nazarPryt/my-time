import type { Month } from '@my-time/contracts'
import { format, parse } from 'date-fns'
import { shiftMonth } from '../../../lib/month'

const MONTH = 'yyyy-MM'

function asDate(month: Month): Date {
	return parse(month, MONTH, new Date())
}

/**
 * The chips under the add buttons: the last `count` months up to `current`,
 * oldest first. A month shown from elsewhere (a saved entry's date) gets a
 * chip of its own at its place in time.
 */
export function monthChips(current: Month, shown: Month, count = 4): Month[] {
	const recent = Array.from({ length: count }, (_, i) =>
		shiftMonth(current, i - count + 1),
	)
	if (recent.includes(shown)) return recent
	return [...recent, shown].sort()
}

/** "Sep", or "Dec 25" when the year differs from `current`'s. */
export function monthChipLabel(month: Month, current: Month): string {
	const sameYear = month.slice(0, 4) === current.slice(0, 4)
	return format(asDate(month), sameYear ? 'MMM' : 'MMM yy')
}

/** "November", or "November 2025" when the year differs from `current`'s. */
export function monthTitle(month: Month, current: Month): string {
	const sameYear = month.slice(0, 4) === current.slice(0, 4)
	return format(asDate(month), sameYear ? 'LLLL' : 'LLLL yyyy')
}
