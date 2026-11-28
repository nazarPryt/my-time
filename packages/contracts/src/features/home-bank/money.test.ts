import { describe, expect, it } from 'bun:test'
import { formatMinorAsAmount, parseAmountToMinor } from './money'

describe('parseAmountToMinor', () => {
	it.each([
		['12', 1200],
		['12.5', 1250],
		['12,50', 1250],
		['0.01', 1],
		[' 7.05 ', 705],
		['-3', -300],
		['-0.5', -50],
		['0', 0],
		['-0', 0],
		['9999999999.99', 999_999_999_999],
	])('reads %p as %p cents', (text, minor) => {
		expect(parseAmountToMinor(text)).toBe(minor)
	})

	it.each([
		[''],
		['abc'],
		['1.234'],
		['1 000'],
		['1,000.50'],
		['€12'],
		['+5'],
		['.5'],
		['12.'],
		['12345678901'],
	])('rejects %p', (text) => {
		expect(parseAmountToMinor(text)).toBeNull()
	})
})

describe('formatMinorAsAmount', () => {
	it.each([
		[1250, '12.50'],
		[1, '0.01'],
		[0, '0.00'],
		[-305, '-3.05'],
		[100_000, '1000.00'],
	])('formats %p as %p', (minor, text) => {
		expect(formatMinorAsAmount(minor)).toBe(text)
	})

	it('round-trips with parseAmountToMinor', () => {
		for (const minor of [1, 99, 100, 1250, -42, 123_456_789])
			expect(parseAmountToMinor(formatMinorAsAmount(minor))).toBe(minor)
	})
})
