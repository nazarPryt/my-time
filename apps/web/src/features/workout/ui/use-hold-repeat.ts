import {
	type MouseEvent,
	type PointerEvent,
	useCallback,
	useEffect,
	useRef,
} from 'react'

/** How long a press lasts before it starts repeating. */
const HOLD_DELAY_MS = 400
/** How often a held press repeats. */
const REPEAT_EVERY_MS = 70

/**
 * Button props that run `action` once per click, and keep running it while
 * the button is held down, like a phone's stepper.
 */
export function useHoldRepeat(action: () => void) {
	const actionRef = useRef(action)
	actionRef.current = action
	const timerRef = useRef<number | undefined>(undefined)
	// The click that ends a hold mustn't add one more step.
	const heldRef = useRef(false)

	const stop = useCallback(() => {
		window.clearTimeout(timerRef.current)
		timerRef.current = undefined
	}, [])

	const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
		if (event.button !== 0) return
		stop()
		heldRef.current = false
		const repeat = () => {
			heldRef.current = true
			actionRef.current()
			timerRef.current = window.setTimeout(repeat, REPEAT_EVERY_MS)
		}
		timerRef.current = window.setTimeout(repeat, HOLD_DELAY_MS)
		// A button disabled at its limit never sees the release itself.
		const release = () => {
			stop()
			// After the click this release brings, if any.
			window.setTimeout(() => {
				heldRef.current = false
			})
		}
		window.addEventListener('pointerup', release, { once: true })
		window.addEventListener('pointercancel', release, { once: true })
	}

	const onClick = () => {
		if (heldRef.current) return
		actionRef.current()
	}

	useEffect(() => stop, [stop])

	return {
		onPointerDown,
		onPointerLeave: stop,
		onClick,
		// A long press on a phone would otherwise open the context menu.
		onContextMenu: (event: MouseEvent) => event.preventDefault(),
	}
}
