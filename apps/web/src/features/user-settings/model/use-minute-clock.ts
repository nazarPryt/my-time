import { useEffect, useState } from 'react'

const MINUTE = 60_000

/** The current instant, refreshed when each minute starts. */
export function useMinuteClock(): Date {
	const [now, setNow] = useState(() => new Date())

	useEffect(() => {
		let timer: ReturnType<typeof setTimeout>
		function schedule() {
			timer = setTimeout(
				() => {
					setNow(new Date())
					schedule()
				},
				MINUTE - (Date.now() % MINUTE),
			)
		}
		schedule()
		return () => clearTimeout(timer)
	}, [])

	return now
}
