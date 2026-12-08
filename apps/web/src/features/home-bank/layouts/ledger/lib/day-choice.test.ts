import { describe, expect, test } from 'bun:test'
import { dayBefore, dayChoice } from './day-choice'

describe('dayBefore', () => {
	test('crosses months and years', () => {
		expect(dayBefore('2026-11-26')).toBe('2026-11-25')
		expect(dayBefore('2026-12-01')).toBe('2026-11-30')
		expect(dayBefore('2027-01-01')).toBe('2026-12-31')
	})
})

describe('dayChoice', () => {
	test('names today and yesterday; anything else was picked', () => {
		expect(dayChoice('2026-11-26', '2026-11-26')).toBe('today')
		expect(dayChoice('2026-11-25', '2026-11-26')).toBe('yesterday')
		expect(dayChoice('2026-11-24', '2026-11-26')).toBe('picked')
		expect(dayChoice('2026-11-27', '2026-11-26')).toBe('picked')
	})
})
