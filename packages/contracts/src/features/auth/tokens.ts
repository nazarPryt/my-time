import { z } from 'zod'
import { MeResponseSchema } from './me'

/** Name of the httpOnly cookie the web app's refresh token travels in. */
export const REFRESH_TOKEN_COOKIE = 'refreshToken'

export const RefreshTokenCookieSchema = z.object({
	[REFRESH_TOKEN_COOKIE]: z.string().optional(),
})

/** Both tokens in the body, for clients without cookies (extension, desktop). */
export const TokenPairSchema = z.object({
	accessToken: z.string(),
	refreshToken: z.string(),
})
export type TokenPair = z.infer<typeof TokenPairSchema>

export const AuthTokensSchema = z.object({
	accessToken: z.string(),
})
export type AuthTokens = z.infer<typeof AuthTokensSchema>

export const AuthResponseSchema = z.object({
	user: MeResponseSchema,
	tokens: AuthTokensSchema,
})
export type AuthResponse = z.infer<typeof AuthResponseSchema>

export const RefreshResponseSchema = z.object({
	tokens: AuthTokensSchema,
})
export type RefreshResponse = z.infer<typeof RefreshResponseSchema>
