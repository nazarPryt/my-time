import type { SessionResponse, TimerSnapshot } from '@my-time/contracts'
import { SessionSyncState } from '@my-time/session-sync'
import { create } from 'zustand'
import {
	createLiveCache,
	detachedLiveCache,
	type LiveCache,
} from './live-cache'
import { createSessionCommands } from './session-commands'
import { createSummaryRefresh, type SummaryTarget } from './summary-refresh'
import { createTimerPresentation } from './timer-presentation'
import type { TimeTrackerState } from './types'

/** Sync and display state; the session and summary themselves live in the query cache. */
export const useTimeTrackerStore = create<TimeTrackerState>((set, get) => {
	const sync = new SessionSyncState()
	let signal: AbortSignal | undefined
	let cache: LiveCache = detachedLiveCache
	const timer = createTimerPresentation(
		set,
		() => cache.session(),
		() => void refreshSummary(),
	)
	const summaryTarget: SummaryTarget = {
		apply: (summary) => {
			cache.setToday(summary)
			if (summary.timer) timer.accept(summary.timer)
		},
		fail: (message) => set({ error: message }),
	}
	let queue = createSummaryRefresh(sync, summaryTarget)

	function refreshSummary(requestSignal?: AbortSignal): Promise<void> {
		return queue(requestSignal ?? signal)
	}

	function confirmSession(
		activeSession: SessionResponse | null,
		snapshot?: TimerSnapshot,
	): void {
		cache.setSession(activeSession)
		set({ loading: false, error: null })
		timer.confirm(snapshot)
	}

	return {
		desktopStatus: 'checking',
		applyDesktopPresence: (connected) =>
			set({ desktopStatus: connected ? 'connected' : 'disconnected' }),
		loading: true,
		submitting: false,
		elapsed: 0,
		dailySeconds: null,
		error: null,

		beginSync: (lifetime, queryClient) => {
			sync.reset()
			signal = lifetime
			cache = createLiveCache(queryClient)
			cache.reset()
			// New owner, new queue: an old aborted request cannot drain this one.
			queue = createSummaryRefresh(sync, summaryTarget)
			timer.clear()
			set({
				desktopStatus: 'checking',
				elapsed: 0,
				dailySeconds: null,
				loading: true,
				submitting: false,
				error: null,
			})
		},
		endSync: () => {
			timer.clear()
			cache.reset()
			set({ desktopStatus: 'unknown', dailySeconds: null, elapsed: 0 })
			sync.reset()
		},
		disconnectStream: () => {
			sync.disconnect()
			set({ desktopStatus: 'unknown' })
		},
		applySnapshot: (activeSession, timer) => {
			sync.receiveSnapshot()
			confirmSession(activeSession, timer)
		},
		refreshSummary,
		syncFailed: (message) => set({ loading: false, error: message }),
		...createSessionCommands(
			set,
			get,
			() => cache.session(),
			sync,
			confirmSession,
		),
	}
})
