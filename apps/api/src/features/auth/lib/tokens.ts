import type { JwtHandle } from '@shared/jwt'
import {
	ACCESS_TOKEN_TTL_SECONDS,
	REFRESH_TOKEN_TTL_SECONDS,
} from '../constants'
import type { SignedTokenPair } from '../types'

/**
 * Pure JWT signing — no persistence. Callers decide whether/how to store the
 * refresh token (see signAndSaveTokens in service.ts).
 */
export async function signTokenPair(
	jwt: JwtHandle,
	userId: string,
): Promise<SignedTokenPair> {
	const now = Math.floor(Date.now() / 1000)
	const refreshExpiresAt = new Date((now + REFRESH_TOKEN_TTL_SECONDS) * 1000)
	const [accessToken, refreshToken] = await Promise.all([
		jwt.sign({
			sub: userId,
			exp: now + ACCESS_TOKEN_TTL_SECONDS,
			jti: crypto.randomUUID(),
		}),
		jwt.sign({
			sub: userId,
			exp: now + REFRESH_TOKEN_TTL_SECONDS,
			jti: crypto.randomUUID(),
		}),
	])
	return { accessToken, refreshToken, refreshExpiresAt }
}
