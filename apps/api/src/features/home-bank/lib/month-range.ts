import type { Month } from '@my-time/contracts'
import { addMonths, format, parse } from 'date-fns'

const DATE = 'yyyy-MM-dd'

/** "2026-11" → { from: "2026-11-01", to: "2026-12-01" }; `to` is exclusive. */
export function monthRange(month: Month): { from: string; to: string } {
	const first = parse(`${month}-01`, DATE, new Date())
	return { from: format(first, DATE), to: format(addMonths(first, 1), DATE) }
}
