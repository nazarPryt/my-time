import type { SessionResponse, TimerSnapshot } from '@my-time/contracts'
import type { QueryClient } from '@tanstack/react-query'

export type TimeChartEntry = {
	date: string
	label: string
	hours: number
	totalWorkSeconds: number
}

export type DesktopStatus =
	| 'checking'
	| 'connected'
	| 'disconnected'
	| 'unknown'

export interface TimeTrackerState {
	desktopStatus: DesktopStatus
	applyDesktopPresence(connected: boolean): void
	loading: boolean
	submitting: boolean
	elapsed: number
	dailySeconds: number | null
	error: string | null
	applySnapshot(
		activeSession: SessionResponse | null,
		timer?: TimerSnapshot,
	): void
	/** Starts a new owner whose confirmed state goes into `queryClient`. */
	beginSync(signal: AbortSignal, queryClient: QueryClient): void
	endSync(): void
	disconnectStream(): void
	refreshSummary(signal?: AbortSignal): Promise<void>
	syncFailed(message: string): void
	startWork(): Promise<void>
	stopWork(): Promise<void>
	abandonSession(id: string): Promise<void>
}

export type SetTrackerState = (state: Partial<TimeTrackerState>) => void
