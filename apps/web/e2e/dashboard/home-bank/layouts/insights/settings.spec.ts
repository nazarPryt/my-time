import { HOME_BANK_TEST_IDS } from '@/features/home-bank/test-ids'
import { mockFeatureFlags } from '../../../../support/feature-flags.mocks'
import { mockUserSettings } from '../../../../support/user-settings.mocks'
import { mockSettingsNavigation } from '../../../settings/settings.mocks'
import { SettingsPage } from '../../../settings/settings-page'
import { expect, test } from '../../home-bank.fixtures'
import { mockHomeBank } from '../../home-bank.mocks'
import { InsightsPage } from './insights-page'

test('picking Month Insights in Settings shows it on Home Bank', async ({
	page,
}) => {
	await mockFeatureFlags(page, ['home-bank'])
	await mockSettingsNavigation(page)
	await mockHomeBank(page)
	const patches = await mockUserSettings(page)
	const settings = new SettingsPage(page)
	await settings.goto()

	// Click the card, not check() the radio: the radio is controlled and turns
	// checked a moment after the click, which check() reads as a failed click.
	await page.getByTestId(HOME_BANK_TEST_IDS.layoutOption('insights')).click()
	await expect(settings.homeBankLayout('insights')).toBeChecked()
	await expect.poll(() => patches.length).toBe(1)
	expect(patches[0]?.postDataJSON()).toEqual({
		homeBank: { layout: 'insights' },
	})

	await settings.navLink('home-bank').click()
	await expect(new InsightsPage(page).hero).toBeVisible()
})
