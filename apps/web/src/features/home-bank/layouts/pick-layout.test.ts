import { describe, expect, test } from 'bun:test'
import { pickLayout } from './pick-layout'

describe('pickLayout', () => {
	const built = [{ id: 'classic' as const }, { id: 'wallet' as const }]

	test('uses the saved layout when this build has it', () => {
		expect(pickLayout(built, 'wallet').id).toBe('wallet')
	})

	test('falls back to the default for a layout this build lacks', () => {
		expect(pickLayout(built, 'calendar').id).toBe('classic')
	})

	test('falls back to the first one when the default is gone too', () => {
		expect(pickLayout([{ id: 'ledger' as const }], 'calendar').id).toBe(
			'ledger',
		)
	})

	test('throws when there are no layouts', () => {
		expect(() => pickLayout([], 'classic')).toThrow()
	})
})
