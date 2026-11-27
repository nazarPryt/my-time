import { describe, expect, it } from 'bun:test'
import { readBearerToken, verifyBearerToken, verifyToken } from '../jwt'

const jwt = {
	verify: async (token: string) =>
		token === 'valid' ? { sub: 'user-1', exp: 1_800_000_000 } : false,
}

describe('readBearerToken', () => {
	it('returns the token after the Bearer prefix', () => {
		expect(readBearerToken('Bearer abc.def')).toBe('abc.def')
	})

	it('returns null for a missing or non-Bearer header', () => {
		expect(readBearerToken(undefined)).toBeNull()
		expect(readBearerToken('Basic abc')).toBeNull()
	})
})

describe('verifyToken', () => {
	it('returns the subject and expiry of a valid token', async () => {
		expect(await verifyToken(jwt, 'valid')).toEqual({
			userId: 'user-1',
			expiresAt: 1_800_000_000,
		})
	})

	it('returns null for an invalid token or one without a subject', async () => {
		expect(await verifyToken(jwt, 'forged')).toBeNull()
		expect(
			await verifyToken({ verify: async () => ({ exp: 1 }) }, 'valid'),
		).toBeNull()
	})
})

describe('verifyBearerToken', () => {
	it('verifies the token inside an Authorization header', async () => {
		expect((await verifyBearerToken(jwt, 'Bearer valid'))?.userId).toBe(
			'user-1',
		)
		expect(await verifyBearerToken(jwt, 'valid')).toBeNull()
	})
})
