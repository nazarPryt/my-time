import { useEffect, useState } from 'react'

interface Size {
	width: number
	height: number
}

/** The element's content size, kept current with a ResizeObserver. Pass `ref` to the element. */
export function useElementSize<T extends Element>() {
	const [element, setElement] = useState<T | null>(null)
	const [size, setSize] = useState<Size>({ width: 0, height: 0 })

	useEffect(() => {
		if (!element) return
		const observer = new ResizeObserver(([entry]) => {
			if (!entry) return
			const { width, height } = entry.contentRect
			setSize((prev) =>
				prev.width === width && prev.height === height
					? prev
					: { width, height },
			)
		})
		observer.observe(element)
		return () => observer.disconnect()
	}, [element])

	return { ref: setElement, ...size }
}
