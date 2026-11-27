import type { CookieOptions } from 'elysia'

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60
export const EXTENSION_TOKEN_TTL_MS = 5 * 60 * 1000

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
	httpOnly: true,
	secure: true,
	sameSite: 'strict',
	maxAge: REFRESH_TOKEN_TTL_SECONDS,
	path: '/',
}

/** Hex characters of the email hash in `login failed` logs (docs/observability.md). */
export const EMAIL_HASH_LENGTH = 12

export const PURGE_REFRESH_TOKENS_JOB = 'auth.purge-expired-refresh-tokens'
/** Sundays at 03:00. */
export const PURGE_REFRESH_TOKENS_CRON = '0 3 * * 0'

export const DESKTOP_PAIRING_TTL_SECONDS = 5 * 60
export const DESKTOP_PAIRING_POLL_SECONDS = 5
export const DESKTOP_PAIRING_MAX_STARTS = 5
export const DESKTOP_PAIRING_START_WINDOW_MINUTES = 1
export const DESKTOP_DEVICE_SECRET_BYTES = 32
export const DESKTOP_CONFIRMATION_CODE_BYTES = 4
/** Rate-limit key when the client address can't be read. */
export const UNKNOWN_CLIENT_ADDRESS = 'unknown'

/** Pairing responses carry device secrets and tokens; never cache them. */
export const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' } as const
