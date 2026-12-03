import { useSyncExternalStore } from 'react'

// Tailwind's `lg`: from here the composer sits beside the list; below it
// opens as a sheet from the bottom bar.
const WIDE = '(min-width: 64rem)'

function subscribe(onChange: () => void) {
	const query = window.matchMedia(WIDE)
	query.addEventListener('change', onChange)
	return () => query.removeEventListener('change', onChange)
}

function isWide() {
	return window.matchMedia(WIDE).matches
}

/** True when the composer fits next to the list. */
export function useIsWide() {
	return useSyncExternalStore(subscribe, isWide)
}
