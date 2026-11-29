import type { SessionResponse, TimerSnapshot } from '@my-time/contracts'
import { createClockCheck, TimerDisplay } from '@my-time/session-sync'
import { differenceInSeconds } from 'date-fns'
import type { SetTrackerState } from './types'

/** Own local display ticks; server snapshots own accounting. */
export function createTimerPresentation(
	set: SetTrackerState,
	activeSession: () => SessionResponse | null,
	onNewDay: () => void,
) {
	let display: TimerDisplay | null = null
	let tick: ReturnType<typeof setInterval> | undefined
	const checkClock = createClockCheck(() => performance.now(), onNewDay)

	function elapsedSeconds(): number {
		if (display) return display.sessionSeconds()
		const active = activeSession()
		if (!active) return 0
		return Math.max(0, differenceInSeconds(new Date(), active.startedAt))
	}

	function render(): void {
		checkClock()
		set({
			elapsed: elapsedSeconds(),
			dailySeconds: display?.dailySeconds() ?? null,
		})
	}

	function accept(timer: TimerSnapshot): void {
		display = new TimerDisplay(timer)
		render()
	}

	function clear(): void {
		clearInterval(tick)
		tick = undefined
		display = null
	}

	function confirm(timer?: TimerSnapshot): void {
		clear()
		if (timer) accept(timer)
		else render()
		tick = setInterval(render, 1000)
	}

	return { accept, confirm, clear }
}
