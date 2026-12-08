import { useQuery } from '@tanstack/react-query'
import { liveQueries } from './live-cache'
import { useTimeTrackerStore } from './store'

/** The confirmed running session; `loading` until the stream's first snapshot is on screen. */
export function useLiveSession() {
	const session = useQuery(liveQueries.session())
	const syncLoading = useTimeTrackerStore((s) => s.loading)
	const failed = useTimeTrackerStore((s) => s.error !== null)

	return {
		activeSession: session.data ?? null,
		// The cache hands data to React a tick after the store flips `loading`.
		loading: syncLoading || (session.data === undefined && !failed),
	}
}

export function useTodaySummary() {
	return useQuery(liveQueries.today()).data ?? null
}
