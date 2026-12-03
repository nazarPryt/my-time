import type { Month } from '@my-time/contracts'
import { useQuery } from '@tanstack/react-query'
import { homeBankQueries } from '../../../api/queries'
import { shiftMonth } from '../../../lib/month'

/** The month before `month`, for "vs last month"; shares the cache with the month switcher. */
export function usePreviousMonth(month: Month) {
	const previous = shiftMonth(month, -1)
	const query = useQuery(homeBankQueries.month(previous))

	return {
		month: previous,
		/** Null while it loads or when it failed; the comparison then says nothing. */
		summary: query.data?.summary ?? null,
		loading: query.isPending,
	}
}

export type PreviousMonth = ReturnType<typeof usePreviousMonth>
