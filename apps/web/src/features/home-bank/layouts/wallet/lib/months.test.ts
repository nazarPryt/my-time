import { describe, expect, test } from 'bun:test'
import { monthChipLabel, monthChips, monthTitle } from './months'

describe('monthChips', () => {
	test('the last four months, oldest first', () => {
		expect(monthChips('2026-11', '2026-11')).toEqual([
			'2026-08',
			'2026-09',
			'2026-10',
			'2026-11',
		])
	})

	test('crosses the new year', () => {
		expect(monthChips('2027-01', '2027-01')).toEqual([
			'2026-10',
			'2026-11',
			'2026-12',
			'2027-01',
		])
	})

	test('a month shown from elsewhere gets its own chip in order', () => {
		expect(monthChips('2026-11', '2026-03')).toEqual([
			'2026-03',
			'2026-08',
			'2026-09',
			'2026-10',
			'2026-11',
		])
	})
})

describe('labels', () => {
	test('the year shows only when it differs', () => {
		expect(monthChipLabel('2026-09', '2026-11')).toBe('Sep')
		expect(monthChipLabel('2025-12', '2026-01')).toBe('Dec 25')
		expect(monthTitle('2026-11', '2026-11')).toBe('November')
		expect(monthTitle('2025-12', '2026-01')).toBe('December 2025')
	})
})
