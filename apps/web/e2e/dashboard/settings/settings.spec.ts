import { DASHBOARD_PATH } from '../home/home-page'
import { expect, test } from './settings.fixtures'
import { SETTINGS_PATH } from './settings-page'

test.describe('Settings placeholder', () => {
	test('renders all planned sections through direct navigation and reload', async ({
		page,
		settingsPage,
	}) => {
		await settingsPage.goto()
		await expect(settingsPage.sections).toHaveCount(4)
		await expect(settingsPage.sections.nth(0)).toContainText('Profile')
		await expect(settingsPage.sections.nth(1)).toContainText('Timezone')
		await expect(settingsPage.sections.nth(2)).toContainText('Preferences')
		await expect(settingsPage.sections.nth(3)).toContainText('Appearance')
		await expect(settingsPage.placeholders).toHaveCount(4)
		await page.reload()
		await expect(settingsPage.settings).toBeVisible()
		await expect(page).toHaveURL(SETTINGS_PATH)
	})

	test('supports navigation to home and back through the dashboard shell', async ({
		page,
		settingsPage,
	}) => {
		await settingsPage.goto()
		await settingsPage.navLink('home').click()
		await expect(settingsPage.dashboardHome).toBeVisible()
		await expect(page).toHaveURL(
			(url) => url.pathname === DASHBOARD_PATH.replace(/\/$/, ''),
		)
		await settingsPage.navLink('settings').click()
		await expect(settingsPage.settings).toBeVisible()
		await expect(page).toHaveURL(SETTINGS_PATH)
	})
})
