import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { useMediaQuery } from '@/shared/lib/use-media-query'

/** Tailwind's `sm`. */
const WIDE = '(min-width: 40rem)'

/**
 * The router's devtools, in development only (the package renders nothing in
 * a production build). Hidden on a phone-sized screen, where its floating
 * button would cover the page's own buttons.
 */
export function RouterDevtools() {
	const wide = useMediaQuery(WIDE)

	if (!wide) return null
	return <TanStackRouterDevtools position="bottom-right" />
}
