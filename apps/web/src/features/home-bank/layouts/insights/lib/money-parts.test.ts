import { describe, expect, test } from 'bun:test'
import { currencySymbol, formatRoundMoney, moneyParts } from './money-parts'

describe('moneyParts', () => {
	test('splits off the cents and always shows the sign', () => {
		expect(moneyParts(124_791, 'EUR', 'en-US')).toEqual({
			whole: '+€1,247',
			fraction: '.91',
			after: '',
		})
		expect(moneyParts(-5_000, 'EUR', 'en-US')).toEqual({
			whole: '-€50',
			fraction: '.00',
			after: '',
		})
	})

	test('keeps a symbol that follows the number apart', () => {
		const parts = moneyParts(124_791, 'EUR', 'de-DE')
		expect(parts.whole).toBe('+1.247')
		expect(parts.fraction).toBe(',91')
		expect(parts.after.trim()).toBe('€')
	})
})

describe('formatRoundMoney', () => {
	test('drops the cents', () => {
		expect(formatRoundMoney(120_000, 'EUR', 'en-US')).toBe('€1,200')
		expect(formatRoundMoney(7_123, 'EUR', 'en-US')).toBe('€71')
		expect(formatRoundMoney(7_150, 'EUR', 'en-US')).toBe('€72')
	})
})

describe('currencySymbol', () => {
	test('is the narrow symbol', () => {
		expect(currencySymbol('EUR', 'en-US')).toBe('€')
		expect(currencySymbol('UAH', 'en-US')).toBe('₴')
	})
})
