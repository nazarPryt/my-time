import { describe, expect, test } from 'bun:test'
import { formatMoney, formatSignedMoney } from './format-money'

// The real output depends on the locale, so compare with Intl directly.
const euros = (value: number, signDisplay: 'auto' | 'always' = 'auto') =>
	new Intl.NumberFormat(undefined, {
		style: 'currency',
		currency: 'EUR',
		signDisplay,
	}).format(value)

describe('formatMoney', () => {
	test('turns cents into the currency amount', () => {
		expect(formatMoney(1250, 'EUR')).toBe(euros(12.5))
		expect(formatMoney(-600, 'EUR')).toBe(euros(-6))
		expect(formatMoney(0, 'EUR')).toBe(euros(0))
	})

	test('uses the account currency', () => {
		expect(formatMoney(100, 'USD')).not.toBe(formatMoney(100, 'EUR'))
	})
})

describe('formatSignedMoney', () => {
	test('income is positive and an expense negative', () => {
		expect(formatSignedMoney('income', 210_000, 'EUR')).toBe(
			euros(2100, 'always'),
		)
		expect(formatSignedMoney('expense', 1250, 'EUR')).toBe(
			euros(-12.5, 'always'),
		)
	})
})
