import type { AuthResponse, MeResponse, TokenPair } from '@my-time/contracts'
import type { UserRecord } from '../types'

export function toMeResponse(user: UserRecord): MeResponse {
	return { id: user.id, email: user.email, name: user.name }
}

/** The web app gets only the access token in the body; the refresh token goes in a cookie. */
export function toAuthResponse(
	user: MeResponse,
	tokens: TokenPair,
): AuthResponse {
	return { user, tokens: { accessToken: tokens.accessToken } }
}
