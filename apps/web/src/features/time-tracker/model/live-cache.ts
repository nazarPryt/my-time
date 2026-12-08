import type { SessionResponse, TodaySummaryResponse } from '@my-time/contracts'
import {
	type QueryClient,
	queryOptions,
	skipToken,
} from '@tanstack/react-query'
import { timeTrackerKeys } from '../api/keys'

/**
 * The live session and today's summary. Only the sync writes them, after its
 * guards accept a snapshot or a read, so components never fetch them.
 */
export const liveQueries = {
	session: () =>
		queryOptions<SessionResponse | null>({
			queryKey: timeTrackerKeys.session,
			queryFn: skipToken,
		}),
	today: () =>
		queryOptions<TodaySummaryResponse>({
			queryKey: timeTrackerKeys.today,
			queryFn: skipToken,
		}),
}

export interface LiveCache {
	session(): SessionResponse | null
	setSession(session: SessionResponse | null): void
	setToday(summary: TodaySummaryResponse): void
	/** Back to unknown; mounted components keep observing the same entries. */
	reset(): void
}

export function createLiveCache(queryClient: QueryClient): LiveCache {
	const { queryKey: sessionKey } = liveQueries.session()
	const { queryKey: todayKey } = liveQueries.today()
	return {
		session: () => queryClient.getQueryData(sessionKey) ?? null,
		setSession: (session) => queryClient.setQueryData(sessionKey, session),
		setToday: (summary) => {
			queryClient.setQueryData(todayKey, summary)
			// Today changed, so the 30-day chart did too.
			void queryClient.invalidateQueries({ queryKey: timeTrackerKeys.weekly })
		},
		reset: () => {
			void queryClient.resetQueries({ queryKey: sessionKey })
			void queryClient.resetQueries({ queryKey: todayKey })
		},
	}
}

/** Before any owner mounts, and in tests that don't need a cache. */
export const detachedLiveCache: LiveCache = {
	session: () => null,
	setSession: () => {},
	setToday: () => {},
	reset: () => {},
}
