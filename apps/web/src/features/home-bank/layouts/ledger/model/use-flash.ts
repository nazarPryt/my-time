import { useEffect, useState } from 'react'

const FLASH_MS = 1_200

/** The row just added or saved, highlighted for a moment. */
export function useFlash() {
	// A new object each time, so saving the same row again restarts the timer.
	const [flashed, setFlashed] = useState<{ id: string } | null>(null)

	useEffect(() => {
		if (!flashed) return
		const timer = setTimeout(() => setFlashed(null), FLASH_MS)
		return () => clearTimeout(timer)
	}, [flashed])

	return {
		flashId: flashed?.id ?? null,
		flash: (id: string) => setFlashed({ id }),
	}
}
