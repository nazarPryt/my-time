import { create } from 'zustand'

const TARGET_KEY = 'rest-timer-target'
const STARTED_AT_KEY = 'rest-timer-started-at'

const DEFAULT_TARGET_SECONDS = 90

/** A rest saved longer ago than this is from an old workout, not the current one. */
const RESTORE_WINDOW_MS = 60 * 60 * 1000

interface RestTimerState {
	/** When the current rest began (epoch ms), or null before the first set. */
	startedAt: number | null
	targetSeconds: number
	start: () => void
	changeTarget: (seconds: number) => void
}

function readNumber(key: string): number | null {
	try {
		const saved = Number.parseInt(localStorage.getItem(key) ?? '', 10)
		return Number.isFinite(saved) ? saved : null
	} catch {
		return null
	}
}

function writeValue(key: string, value: string) {
	try {
		localStorage.setItem(key, value)
	} catch {
		// Storage unavailable: the timer still works for this tab.
	}
}

function restoreStartedAt(): number | null {
	const saved = readNumber(STARTED_AT_KEY)
	if (saved === null) return null
	if (Date.now() - saved > RESTORE_WINDOW_MS) return null
	return saved
}

/**
 * The rest timer lives outside the workout page so leaving the page (or
 * reloading it) keeps the running rest; elapsed time is derived from `startedAt`.
 */
export const useRestTimerStore = create<RestTimerState>((set) => ({
	startedAt: restoreStartedAt(),
	targetSeconds: readNumber(TARGET_KEY) ?? DEFAULT_TARGET_SECONDS,
	start: () => {
		const startedAt = Date.now()
		writeValue(STARTED_AT_KEY, String(startedAt))
		set({ startedAt })
	},
	changeTarget: (targetSeconds) => {
		writeValue(TARGET_KEY, String(targetSeconds))
		set({ targetSeconds })
	},
}))
