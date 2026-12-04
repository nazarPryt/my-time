import { useEffect, useState } from 'react'
import {
	MAX_REST_SECONDS,
	restSecondsSince,
	useRestTimerStore,
} from './rest-timer-store'

function secondsSince(startedAt: number | null) {
	if (startedAt === null) return 0
	return restSecondsSince(startedAt)
}

export function useRestTimer() {
	const startedAt = useRestTimerStore((s) => s.startedAt)
	const targetSeconds = useRestTimerStore((s) => s.targetSeconds)
	const changeTarget = useRestTimerStore((s) => s.changeTarget)

	const [elapsed, setElapsed] = useState(() => secondsSince(startedAt))

	const expired = elapsed >= MAX_REST_SECONDS
	const active = startedAt !== null && !expired
	const done = active && elapsed >= targetSeconds
	const progress = active ? Math.min(elapsed / targetSeconds, 1) : 0

	useEffect(() => {
		const tick = () => setElapsed(secondsSince(startedAt))
		tick()
		if (startedAt === null) return
		const id = setInterval(tick, 500)
		return () => clearInterval(id)
	}, [startedAt])

	return {
		elapsed,
		active,
		done,
		progress,
		targetSeconds,
		changeTarget,
	}
}
