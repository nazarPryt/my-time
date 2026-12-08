import { parseWebEnv } from './web-env'

const env = parseWebEnv(import.meta.env)

export const WEB_CONFIG = {
	API_URL: env.VITE_API_URL,
	// Chrome Web Store listing. Leave unset until the extension is published —
	// the setup card then falls back to the manual "Load unpacked" guide.
	EXTENSION_STORE_URL: env.VITE_EXTENSION_STORE_URL,
	ENGLISH_QUIZ_ENTRY: env.VITE_ENGLISH_QUIZ_ENTRY,
	// Sentry project DSN; empty (the default) leaves Sentry off.
	SENTRY_DSN: env.VITE_SENTRY_DSN,
	// Path of the nginx tunnel to Sentry; empty sends events to Sentry directly.
	SENTRY_TUNNEL: env.VITE_SENTRY_TUNNEL,
} as const
