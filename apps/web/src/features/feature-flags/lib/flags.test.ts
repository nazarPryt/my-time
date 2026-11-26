import { describe, expect, it } from 'bun:test'
import { filterByFeatureFlags, isFeatureEnabled } from './flags'

describe('isFeatureEnabled', () => {
	it('is true only for flags in the enabled list', () => {
		expect(isFeatureEnabled(['home-bank'], 'home-bank')).toBe(true)
		expect(isFeatureEnabled([], 'home-bank')).toBe(false)
	})
})

describe('filterByFeatureFlags', () => {
	const items = [{ id: 'always' }, { id: 'bank', flag: 'home-bank' as const }]

	it('hides items whose flag is off', () => {
		expect(filterByFeatureFlags(items, []).map((i) => i.id)).toEqual(['always'])
	})

	it('shows items whose flag is on', () => {
		expect(filterByFeatureFlags(items, ['home-bank']).map((i) => i.id)).toEqual(
			['always', 'bank'],
		)
	})
})
