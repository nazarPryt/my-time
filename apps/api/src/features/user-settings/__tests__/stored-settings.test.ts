import { describe, expect, it } from 'bun:test'
import { DEFAULT_USER_SETTINGS } from '@my-time/contracts'
import { applySettingsChange, readStoredSettings } from '../lib/stored-settings'

describe('readStoredSettings', () => {
	it('gives the defaults when nothing was saved', () => {
		expect(readStoredSettings(null)).toEqual(DEFAULT_USER_SETTINGS)
		expect(readStoredSettings({})).toEqual(DEFAULT_USER_SETTINGS)
	})

	it('keeps a saved layout', () => {
		expect(readStoredSettings({ homeBank: { layout: 'calendar' } })).toEqual({
			homeBank: { layout: 'calendar' },
		})
	})

	it('falls back to the default for a layout that no longer exists', () => {
		expect(readStoredSettings({ homeBank: { layout: 'removed' } })).toEqual(
			DEFAULT_USER_SETTINGS,
		)
	})

	it('falls back to the defaults for JSON of the wrong shape', () => {
		expect(readStoredSettings('broken')).toEqual(DEFAULT_USER_SETTINGS)
		expect(readStoredSettings({ homeBank: 'calendar' })).toEqual(
			DEFAULT_USER_SETTINGS,
		)
	})

	it('drops keys no setting uses', () => {
		expect(
			readStoredSettings({ homeBank: { layout: 'wallet', old: 1 }, gone: 2 }),
		).toEqual({ homeBank: { layout: 'wallet' } })
	})
})

describe('applySettingsChange', () => {
	it('changes only what the change names', () => {
		const current = { homeBank: { layout: 'wallet' as const } }
		expect(applySettingsChange(current, {})).toEqual(current)
		expect(applySettingsChange(current, { homeBank: {} })).toEqual(current)
		expect(
			applySettingsChange(current, { homeBank: { layout: 'ledger' } }),
		).toEqual({ homeBank: { layout: 'ledger' } })
	})
})
