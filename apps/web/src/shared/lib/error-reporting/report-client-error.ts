import {
	API_PREFIX,
	CLIENT_ERRORS_ROUTES,
	type ClientErrorReport,
} from '@my-time/contracts'
import type { ErrorInfo } from 'react'
import { APP_VERSION } from '@/shared/config/app-version'
import { WEB_CONFIG } from '@/shared/config/web-config'
import { tokenStorage } from '../token-storage'
import { buildClientErrorReport } from './build-client-error-report'
import { createErrorReporter } from './create-error-reporter'
import { captureInSentry, sentryRootErrorHandlers } from './sentry'

const ENDPOINT = `${WEB_CONFIG.API_URL}${API_PREFIX}${CLIENT_ERRORS_ROUTES.prefix}${CLIENT_ERRORS_ROUTES.root}`

// Plain fetch, not the api client: reporting must never trigger a token
// refresh or report its own failure.
function send(report: ClientErrorReport): void {
	const token = tokenStorage.getAccessToken()
	void fetch(ENDPOINT, {
		method: 'POST',
		keepalive: true,
		headers: {
			'Content-Type': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		body: JSON.stringify(report),
	}).catch(() => {})
}

const report = createErrorReporter(send)

// API logs (Loki) get production builds only.
function sendToApiLogs(error: unknown): void {
	if (!import.meta.env.PROD) return
	report(
		buildClientErrorReport(error, {
			url: window.location.href,
			appVersion: APP_VERSION,
		}),
	)
}

/**
 * Reports an error React or the router caught, which never reaches the
 * window handlers: to Sentry (with the component stack) and the API logs.
 */
export function reportClientError(error: unknown, info?: ErrorInfo): void {
	captureInSentry(error, info)
	sendToApiLogs(error)
}

let installed = false

/**
 * Sends errors nothing else caught (uncaught exceptions and rejections) to
 * the API logs. Sentry catches these itself, so they don't go to it here.
 */
export function installGlobalErrorReporting(): void {
	if (installed) return
	installed = true
	window.addEventListener('error', (event) => {
		// Cross-origin scripts hide their details; such a report says nothing.
		if (!event.error && event.message === 'Script error.') return
		sendToApiLogs(event.error ?? event.message)
	})
	window.addEventListener('unhandledrejection', (event) =>
		sendToApiLogs(event.reason),
	)
}

/** `createRoot` options that report what no error boundary sees (main.tsx). */
export function rootErrorHandlers() {
	return sentryRootErrorHandlers(sendToApiLogs)
}
