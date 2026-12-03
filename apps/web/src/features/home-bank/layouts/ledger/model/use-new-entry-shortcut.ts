import { useEffect, useRef } from 'react'
import { isShortcutTarget } from '../lib/shortcut-target'

/** `N` anywhere on the page, except while typing in a field or using a dialog. */
export function useNewEntryShortcut(onPress: () => void) {
	const onPressRef = useRef(onPress)
	onPressRef.current = onPress

	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key.toLowerCase() !== 'n') return
			if (event.ctrlKey || event.metaKey || event.altKey) return
			if (event.defaultPrevented || !isShortcutTarget(event.target)) return
			// Otherwise the "n" lands in the field that just got focus.
			event.preventDefault()
			onPressRef.current()
		}

		document.addEventListener('keydown', onKeyDown)
		return () => document.removeEventListener('keydown', onKeyDown)
	}, [])
}
