import { describe, expect, it } from 'bun:test'
import { AUTH_ERRORS } from '@my-time/contracts'
import { getAuthErrorMessage } from './auth-error-message'

describe('getAuthErrorMessage', () => {
	it("returns the API's message for an auth error body", () => {
		expect(getAuthErrorMessage(AUTH_ERRORS.EMAIL_TAKEN)).toBe(
			AUTH_ERRORS.EMAIL_TAKEN.message,
		)
	})

	it('falls back to the generic message for anything else', () => {
		expect(getAuthErrorMessage(new TypeError('Failed to fetch'))).toBe(
			AUTH_ERRORS.FALLBACK_MESSAGE.message,
		)
	})

	it('uses the given fallback when there is one', () => {
		expect(
			getAuthErrorMessage(
				'Expired',
				AUTH_ERRORS.DESKTOP_PAIRING_EXPIRED.message,
			),
		).toBe(AUTH_ERRORS.DESKTOP_PAIRING_EXPIRED.message)
	})
})
