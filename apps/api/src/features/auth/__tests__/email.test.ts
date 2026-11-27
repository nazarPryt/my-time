import { describe, expect, it } from 'bun:test'
import { EMAIL_HASH_LENGTH } from '../constants'
import { hashEmail, normalizeEmail } from '../lib/email'

describe('normalizeEmail', () => {
	it('trims and lowercases', () => {
		expect(normalizeEmail('  Maria.Rossi@Example.COM ')).toBe(
			'maria.rossi@example.com',
		)
	})
})

describe('hashEmail', () => {
	it('gives every spelling of one address the same short hash', () => {
		const hash = hashEmail('maria@example.com')
		expect(hash).toHaveLength(EMAIL_HASH_LENGTH)
		expect(hashEmail(' MARIA@example.com')).toBe(hash)
		expect(hashEmail('luca@example.com')).not.toBe(hash)
	})
})
