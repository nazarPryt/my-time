import * as Sentry from '@sentry/react'
import type { AnyRouter } from '@tanstack/react-router'
import type { ErrorInfo } from 'react'
import type { RootOptions } from 'react-dom/client'
import { APP_VERSION } from '@/shared/config/app-version'
import { WEB_CONFIG } from '@/shared/config/web-config'

/** Must match the release the Vite plugin uploads source maps for (vite.config.ts). */
export const SENTRY_RELEASE = `my-time-web@${APP_VERSION}`

/**
 * Starts Sentry when a DSN is configured; without one every call below is a
 * no-op. Sentry catches uncaught errors and rejections itself, React reports
 * the rest through `sentryRootErrorHandlers`, and the app's error boundaries
 * through `reportClientError`.
 */
export function initSentry(router: AnyRouter): void {
	if (!WEB_CONFIG.SENTRY_DSN) return
	Sentry.init({
		dsn: WEB_CONFIG.SENTRY_DSN,
		// Same-origin path that nginx forwards to Sentry (Dockerfile), so ad
		// blockers don't drop events. Unset: events go straight to Sentry.
		tunnel: WEB_CONFIG.SENTRY_TUNNEL || undefined,
		environment: import.meta.env.MODE,
		release: SENTRY_RELEASE,
		// Nothing about the user beyond the id set below: no IP address,
		// cookies, headers, request bodies or query strings.
		dataCollection: {
			userInfo: false,
			cookies: false,
			httpHeaders: false,
			httpBodies: [],
			urlQueryParams: false,
		},
		integrations: [
			// Page loads and navigations, named after the route.
			Sentry.tanstackRouterBrowserTracingIntegration(router),
			// Warnings and errors written to the console become Sentry Logs
			// (on by default), linked to the trace and replay they happened in.
			Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] }),
		],
		// Every trace while developing, a tenth of them in production.
		tracesSampleRate: import.meta.env.DEV ? 1 : 0.1,
		// A replay only of sessions that hit an error, with the minute before it.
		replaysSessionSampleRate: 0,
		replaysOnErrorSampleRate: 1,
	})
	void addReplay()
}

// Replay is ~40 kB gzipped, so it loads in its own chunk after the app starts.
// Text and media are masked by default, so balances and names stay out.
async function addReplay(): Promise<void> {
	try {
		const { replayIntegration } = await import('@sentry/replay')
		Sentry.addIntegration(replayIntegration())
	} catch {
		// A failed chunk load (offline, deploy in between) only loses replays.
	}
}

/**
 * `createRoot` options for errors no error boundary reports: ones that escape
 * every boundary, and ones React recovered from by itself (it would otherwise
 * only log them). Each goes to Sentry with its component stack, to `also`
 * (the API logs), and to the console, as React does by default.
 */
export function sentryRootErrorHandlers(
	also: (error: unknown) => void,
): Pick<RootOptions, 'onUncaughtError' | 'onRecoverableError'> {
	return {
		onUncaughtError: Sentry.reactErrorHandler((error) => {
			console.error('Uncaught error:', error)
			also(error)
		}),
		onRecoverableError: Sentry.reactErrorHandler((error) => {
			console.warn('Recovered from error:', error)
			also(error)
		}),
	}
}

/** Sends an error an error boundary caught, with its component stack. */
export function captureInSentry(error: unknown, info?: ErrorInfo): void {
	if (info?.componentStack) {
		Sentry.captureReactException(error, info)
		return
	}
	Sentry.captureException(error)
}

/** Ties later errors to the signed-in account (its id only); null on sign-out. */
export function setErrorReportingUser(userId: string | null): void {
	Sentry.setUser(userId ? { id: userId } : null)
}
