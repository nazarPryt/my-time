import type { AccountTimeZone, MeResponse } from '@my-time/contracts'
import type { QueryClient } from '@tanstack/react-query'
import { accountKeys } from '@/shared/lib/account'

/**
 * Puts a saved timezone into the account and reloads everything else: days
 * moved, so today's timer, the 30-day summary, workout days and Home Bank's
 * "today" all change.
 */
export function applyAccountTimeZone(
	queryClient: QueryClient,
	saved: AccountTimeZone,
) {
	queryClient.setQueryData<MeResponse>(accountKeys.me, (me) =>
		me ? { ...me, ...saved } : me,
	)
	void queryClient.invalidateQueries({
		predicate: (query) => query.queryKey[0] !== accountKeys.me[0],
	})
}
