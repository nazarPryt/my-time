import { DEFAULT_HOME_BANK_LAYOUT } from '@my-time/contracts'
import { mockFeatureFlags } from '../../support/feature-flags.mocks'
import { expect, test } from './settings.fixtures'

test.describe('Settings: Home Bank layout', () => {
	test('is hidden while Home Bank is off', async ({ settingsPage }) => {
		await settingsPage.goto()
		await expect(settingsPage.sections).toHaveCount(4)
		await expect(settingsPage.homeBankLayoutPicker).toBeHidden()
	})

	test('shows the saved layout as chosen', async ({ page, settingsPage }) => {
		await mockFeatureFlags(page, ['home-bank'])
		await settingsPage.goto()
		await expect(settingsPage.sections).toHaveCount(5)
		await expect(settingsPage.sections.nth(4)).toContainText('Home Bank')
		await expect(
			settingsPage.homeBankLayout(DEFAULT_HOME_BANK_LAYOUT),
		).toBeChecked()
		await expect(settingsPage.saveError).toBeHidden()
	})
})
