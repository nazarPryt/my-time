import { differenceInSeconds } from 'date-fns'
import { create } from 'zustand'
import { REST_TIMER_STORAGE_KEYS } from './constants'

const TARGET_KEY = REST_TIMER_STORAGE_KEYS.target
const STARTED_AT_KEY = REST_TIMER_STORAGE_KEYS.startedAt

const DEFAULT_TARGET_SECONDS = 90

export const MAX_REST_SECONDS = 60 * 60

interface RestTimerState {
	startedAt: number | null
	targetSeconds: number
	start: () => number
	stop: (startedAt?: number) => void
	changeTarget: (seconds: number) => void
}

export function restSecondsSince(startedAt: number, now = Date.now()) {
	return Math.max(0, differenceInSeconds(now, startedAt))
}

function readPositiveInt(key: string): number | null {
	try {
		const saved = Number.parseInt(localStorage.getItem(key) ?? '', 10)
		return Number.isFinite(saved) && saved > 0 ? saved : null
	} catch {
		return null
	}
}

function writeValue(key: string, value: string | null) {
	try {
		if (value === null) localStorage.removeItem(key)
		else localStorage.setItem(key, value)
	} catch {}
}

function readStartedAt(): number | null {
	const saved = readPositiveInt(STARTED_AT_KEY)
	if (saved === null) return null
	const seconds = differenceInSeconds(Date.now(), saved)
	if (seconds < 0 || seconds >= MAX_REST_SECONDS) return null
	return saved
}

function readTargetSeconds() {
	return readPositiveInt(TARGET_KEY) ?? DEFAULT_TARGET_SECONDS
}

export const useRestTimerStore = create<RestTimerState>((set, get) => ({
	startedAt: readStartedAt(),
	targetSeconds: readTargetSeconds(),
	start: () => {
		const startedAt = Date.now()
		writeValue(STARTED_AT_KEY, String(startedAt))
		set({ startedAt })
		return startedAt
	},
	stop: (startedAt) => {
		if (startedAt !== undefined && get().startedAt !== startedAt) return
		writeValue(STARTED_AT_KEY, null)
		set({ startedAt: null })
	},
	changeTarget: (targetSeconds) => {
		writeValue(TARGET_KEY, String(targetSeconds))
		set({ targetSeconds })
	},
}))

export function resetRestTimer() {
	useRestTimerStore.getState().stop()
}

if (typeof window !== 'undefined') {
	window.addEventListener('storage', (event) => {
		if (event.key === STARTED_AT_KEY || event.key === null) {
			useRestTimerStore.setState({ startedAt: readStartedAt() })
		}
		if (event.key === TARGET_KEY || event.key === null) {
			useRestTimerStore.setState({ targetSeconds: readTargetSeconds() })
		}
	})
}
