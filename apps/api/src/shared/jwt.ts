import { jwt } from '@elysiajs/jwt'
import { API_CONFIG } from './api-config'

/** The one JWT plugin every route uses, so name and secret are set in one place. */
export const jwtPlugin = jwt({ name: 'jwt', secret: API_CONFIG.JWT_SECRET })

const BEARER_PREFIX = 'Bearer '

/** The slice of `@elysiajs/jwt` our helpers use, so they're testable without Elysia. */
export type JwtHandle = {
	sign: (payload: { sub: string; exp: number; jti: string }) => Promise<string>
	verify: (token: string) => Promise<false | Record<string, unknown>>
}

export type VerifiedToken = { userId: string; expiresAt: number | undefined }

/** The token from an `Authorization: Bearer <token>` header, or null. */
export function readBearerToken(
	authorization: string | undefined,
): string | null {
	return authorization?.startsWith(BEARER_PREFIX)
		? authorization.slice(BEARER_PREFIX.length)
		: null
}

/** Null when the token is invalid, expired or has no subject. */
export async function verifyToken(
	jwt: Pick<JwtHandle, 'verify'>,
	token: string,
): Promise<VerifiedToken | null> {
	const payload = await jwt.verify(token)
	if (!payload || typeof payload.sub !== 'string') return null
	return {
		userId: payload.sub,
		expiresAt: typeof payload.exp === 'number' ? payload.exp : undefined,
	}
}

export async function verifyBearerToken(
	jwt: Pick<JwtHandle, 'verify'>,
	authorization: string | undefined,
): Promise<VerifiedToken | null> {
	const token = readBearerToken(authorization)
	return token ? verifyToken(jwt, token) : null
}
