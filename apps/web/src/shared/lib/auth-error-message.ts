import { AUTH_ERRORS, AuthErrorSchema } from '@my-time/contracts'

/** The API's own message when the error body is an auth error, otherwise `fallback`. */
export function getAuthErrorMessage(
	error: unknown,
	fallback: string = AUTH_ERRORS.FALLBACK_MESSAGE.message,
): string {
	const result = AuthErrorSchema.safeParse(error)
	return result.success ? result.data.message : fallback
}
