import {
	canonicalTimeZone,
	type LoginRequest,
	type MeResponse,
	type RegisterRequest,
	type TokenPair,
} from '@my-time/contracts'
import { type JwtHandle, verifyToken } from '@shared/jwt'
import { logger } from '@shared/logger'
import { authEventsTotal } from '@shared/metrics'
import { addMilliseconds } from 'date-fns'
import { EXTENSION_TOKEN_TTL_MS } from './constants'
import { hashEmail, normalizeEmail } from './lib/email'
import { toMeResponse } from './lib/responses'
import { signTokenPair } from './lib/tokens'
import {
	authRepository,
	extensionTokenRepository,
	refreshTokenRepository,
} from './repository'
import type { AuthResult, RefreshResult } from './types'

/** Signs a fresh access/refresh pair and persists the refresh token. */
async function signAndSaveTokens(
	jwt: JwtHandle,
	userId: string,
): Promise<TokenPair> {
	const { accessToken, refreshToken, refreshExpiresAt } = await signTokenPair(
		jwt,
		userId,
	)
	await refreshTokenRepository.save(refreshToken, userId, refreshExpiresAt)
	return { accessToken, refreshToken }
}

// Unknown = already used/expired/never issued (e.g. a reused token after rotation).
function refreshFailed(reason: 'unknown-token' | 'invalid-token'): {
	ok: false
} {
	authEventsTotal.inc({ event: 'refresh_failed' })
	logger.warn({ reason }, 'token refresh failed')
	return { ok: false }
}

export const authService = {
	/** `ok: false` means the email already has an account. */
	register: async (
		jwt: JwtHandle,
		data: RegisterRequest,
	): Promise<AuthResult> => {
		const email = normalizeEmail(data.email)
		if (await authRepository.findByEmail(email)) return { ok: false }

		const passwordHash = await Bun.password.hash(data.password)
		const user = await authRepository.create({
			email,
			name: data.name,
			passwordHash,
			// An unknown name keeps the column default rather than failing sign-up.
			timeZone: data.timeZone ? canonicalTimeZone(data.timeZone) : null,
		})

		authEventsTotal.inc({ event: 'register' })
		logger.info({ userId: user.id }, 'user registered')

		const tokens = await signAndSaveTokens(jwt, user.id)
		return { ok: true, user: toMeResponse(user), tokens }
	},

	/**
	 * `ok: false` means wrong email or password. Any other error (e.g. a DB
	 * failure while saving the refresh token) propagates as a 5xx: it isn't the
	 * user's fault and mustn't look like "invalid credentials".
	 */
	login: async (jwt: JwtHandle, body: LoginRequest): Promise<AuthResult> => {
		const user = await authRepository.findByEmail(normalizeEmail(body.email))
		const valid =
			user !== null &&
			(await Bun.password.verify(body.password, user.passwordHash))
		if (!valid) {
			authEventsTotal.inc({ event: 'login_failed' })
			logger.warn({ emailHash: hashEmail(body.email) }, 'login failed')
			return { ok: false }
		}

		authEventsTotal.inc({ event: 'login' })
		logger.info({ userId: user.id }, 'user logged in')

		const tokens = await signAndSaveTokens(jwt, user.id)
		return { ok: true, user: toMeResponse(user), tokens }
	},

	/** `null` when the account behind a still-valid token was deleted. */
	getById: async (id: string): Promise<MeResponse | null> => {
		const user = await authRepository.findById(id)
		return user ? toMeResponse(user) : null
	},

	/**
	 * Atomically consumes a refresh token and mints a fresh pair. The token is
	 * deleted before it's verified — this is deliberate: it's what makes the
	 * token single-use even under two concurrent requests racing on it.
	 */
	refreshTokens: async (
		jwt: JwtHandle,
		rawToken: string,
	): Promise<RefreshResult> => {
		const consumed = await refreshTokenRepository.consume(rawToken)
		if (!consumed) return refreshFailed('unknown-token')

		const verified = await verifyToken(jwt, rawToken)
		if (!verified) return refreshFailed('invalid-token')

		const tokens = await signAndSaveTokens(jwt, verified.userId)
		authEventsTotal.inc({ event: 'refresh' })
		return { ok: true, tokens }
	},

	logout: async (rawToken: string | undefined): Promise<void> => {
		if (rawToken) await refreshTokenRepository.remove(rawToken)
		authEventsTotal.inc({ event: 'logout' })
		logger.info('user logged out')
	},

	/** One-time token for passwordless extension login — see AUTH_ROUTES.extensionToken. */
	createExtensionToken: async (userId: string): Promise<string> => {
		const expiresAt = addMilliseconds(new Date(), EXTENSION_TOKEN_TTL_MS)
		const row = await extensionTokenRepository.create(userId, expiresAt)
		return row.token
	},

	exchangeExtensionToken: async (
		jwt: JwtHandle,
		rawToken: string,
	): Promise<TokenPair | null> => {
		const consumed = await extensionTokenRepository.consume(rawToken)
		if (!consumed) {
			logger.warn('extension token exchange failed')
			return null
		}
		return signAndSaveTokens(jwt, consumed.userId)
	},
}
