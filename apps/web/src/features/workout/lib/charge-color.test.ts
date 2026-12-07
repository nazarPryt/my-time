import { describe, expect, test } from 'bun:test'
import { chargeColor } from './charge-color'

describe('chargeColor', () => {
	test('slides from red to green with the share of the goal', () => {
		expect(chargeColor(0, 0.5)).toBe('oklch(0.7 0.17 25 / 0.5)')
		expect(chargeColor(0.5, 0.5)).toBe('oklch(0.7 0.17 85 / 0.5)')
		expect(chargeColor(1, 0.5)).toBe('oklch(0.7 0.17 145 / 0.5)')
	})

	test('stays green past the goal', () => {
		expect(chargeColor(1.4, 1)).toBe(chargeColor(1, 1))
	})
})
