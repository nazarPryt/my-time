import { DASHBOARD_PATH } from '../home/home-page'
import { expect, test } from './home-bank.fixtures'
import { enableHomeBank } from './home-bank.mocks'
import { HOME_BANK_PATH } from './home-bank-page'

test.describe('Home Bank feature flag', () => {
	test.describe('flag off', () => {
		test('hides the nav item', async ({ homeBankPage }) => {
			await homeBankPage.page.goto(DASHBOARD_PATH)
			await expect(homeBankPage.dashboardHome).toBeVisible()
			await expect(homeBankPage.navLink('settings')).toBeVisible()
			await expect(homeBankPage.navLink('home-bank')).toHaveCount(0)
		})

		test('sends a typed URL back to the dashboard', async ({
			page,
			homeBankPage,
		}) => {
			await homeBankPage.goto()
			await expect(homeBankPage.dashboardHome).toBeVisible()
			await expect(homeBankPage.homeBank).toHaveCount(0)
			await expect(page).toHaveURL(
				(url) => url.pathname === DASHBOARD_PATH.replace(/\/$/, ''),
			)
		})
	})

	test.describe('flag on', () => {
		test.beforeEach(async ({ page }) => {
			await enableHomeBank(page)
		})

		test('opens the page from the nav item', async ({ page, homeBankPage }) => {
			await homeBankPage.page.goto(DASHBOARD_PATH)
			await homeBankPage.navLink('home-bank').click()
			await expect(homeBankPage.homeBank).toBeVisible()
			await expect(page).toHaveURL(HOME_BANK_PATH)
		})

		test('survives direct navigation and reload', async ({
			page,
			homeBankPage,
		}) => {
			await homeBankPage.goto()
			await expect(homeBankPage.homeBank).toBeVisible()
			await page.reload()
			await expect(homeBankPage.homeBank).toBeVisible()
			await expect(page).toHaveURL(HOME_BANK_PATH)
		})
	})
})
