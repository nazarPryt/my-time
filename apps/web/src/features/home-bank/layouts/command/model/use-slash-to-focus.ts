import { type RefObject, useEffect } from 'react'

const FIELDS =
	'input, textarea, select, [contenteditable]:not([contenteditable="false"])'

function typingIn(target: EventTarget | null): boolean {
	return target instanceof Element && target.closest(FIELDS) !== null
}

/** "/" anywhere on the page focuses `ref`, unless the user is typing in a field or a dialog is open. */
export function useSlashToFocus(ref: RefObject<HTMLInputElement | null>) {
	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.key !== '/' || event.defaultPrevented) return
			if (event.ctrlKey || event.metaKey || event.altKey) return
			if (typingIn(event.target)) return
			if (document.querySelector('[role="dialog"], [role="alertdialog"]'))
				return
			event.preventDefault()
			ref.current?.focus()
		}

		document.addEventListener('keydown', onKeyDown)
		return () => document.removeEventListener('keydown', onKeyDown)
	}, [ref])
}
