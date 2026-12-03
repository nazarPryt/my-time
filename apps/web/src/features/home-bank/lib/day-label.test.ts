import { describe, expect, test } from 'bun:test'
import { relativeDayLabel } from './day-label'

describe('relativeDayLabel', () => {
	test('names today and yesterday', () => {
		expect(relativeDayLabel('2026-11-26', '2026-11-26')).toBe('Today')
		expect(relativeDayLabel('2026-11-25', '2026-11-26')).toBe('Yesterday')
		expect(relativeDayLabel('2026-11-30', '2026-12-01')).toBe('Yesterday')
	})

	test('shows the date otherwise', () => {
		expect(relativeDayLabel('2026-11-24', '2026-11-26')).toBe('Tue, 24 Nov')
		expect(relativeDayLabel('2026-11-27', '2026-11-26')).toBe('Fri, 27 Nov')
	})
})
