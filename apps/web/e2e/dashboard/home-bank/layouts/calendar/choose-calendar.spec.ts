import { mockFeatureFlags } from '../../../../support/feature-flags.mocks'
import { mockUserSettings } from '../../../../support/user-settings.mocks'
import { SettingsPage } from '../../../settings/settings-page'
import { MOCK_NOW } from '../../home-bank.mocks'
import { expect, test } from './calendar.fixtures'

test('choosing Calendar in Settings shows it on Home Bank', async ({
	page,
	calendarPage,
}) => {
	await mockFeatureFlags(page, ['home-bank'])
	const patches = await mockUserSettings(page)
	await page.clock.setFixedTime(MOCK_NOW)
	const settings = new SettingsPage(page)
	await settings.goto()

	await expect(settings.homeBankLayout('calendar')).not.toBeChecked()
	await settings.page.getByTestId('home-bank-layout-option-calendar').click()
	await expect(settings.homeBankLayout('calendar')).toBeChecked()
	await expect
		.poll(() => patches.map((p) => p.postDataJSON()))
		.toEqual([{ homeBank: { layout: 'calendar' } }])

	await calendarPage.goto()
	await expect(calendarPage.root).toBeVisible()
	await expect(calendarPage.grid).toBeVisible()
	await expect(calendarPage.summary).toHaveCount(0)
})
