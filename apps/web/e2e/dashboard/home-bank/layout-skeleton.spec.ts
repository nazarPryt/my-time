import { LAST_LAYOUT_KEY } from '@/features/home-bank/lib/last-layout'
import {
	API_USER_SETTINGS,
	mockHomeBankLayout,
} from '../../support/user-settings.mocks'
import { expect, test } from './home-bank.fixtures'
import {
	API_BANK_ACCOUNTS,
	enableHomeBank,
	mockHomeBank,
} from './home-bank.mocks'

test.use({ locale: 'en-US' })

test.describe('Home Bank loading skeleton', () => {
	test.beforeEach(async ({ page }) => {
		await enableHomeBank(page)
		await mockHomeBank(page)
	})

	test('has the shape of the saved layout', async ({ page, homeBankPage }) => {
		await mockHomeBankLayout(page, 'calendar')
		// Accounts never answer, so the page stays loading.
		await page.route(API_BANK_ACCOUNTS, () => {})
		await homeBankPage.goto()

		await expect(homeBankPage.loading).toHaveAttribute(
			'data-layout',
			'calendar',
		)
	})

	test('on a cold load, before the setting arrives, guesses the layout shown last', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBankLayout(page, 'wallet')
		await homeBankPage.goto()
		await expect(homeBankPage.loading).toHaveCount(0)

		// Now neither the setting nor the accounts answer.
		await page.route(API_USER_SETTINGS, () => {})
		await page.route(API_BANK_ACCOUNTS, () => {})
		await page.reload()

		await expect(homeBankPage.loading).toHaveAttribute('data-layout', 'wallet')
	})

	test('without a layout shown before, starts from the default', async ({
		page,
		homeBankPage,
	}) => {
		// Settings and accounts never answer: the page can't know the layout.
		await page.route(API_USER_SETTINGS, () => {})
		await page.route(API_BANK_ACCOUNTS, () => {})
		await homeBankPage.goto()

		await expect(homeBankPage.loading).toHaveAttribute('data-layout', 'classic')
	})

	test('a remembered layout that no longer exists starts from the default', async ({
		page,
		homeBankPage,
	}) => {
		await page.addInitScript(
			(key) => localStorage.setItem(key, 'command'),
			LAST_LAYOUT_KEY,
		)
		await page.route(API_USER_SETTINGS, () => {})
		await page.route(API_BANK_ACCOUNTS, () => {})
		await homeBankPage.goto()

		await expect(homeBankPage.loading).toHaveAttribute('data-layout', 'classic')
	})
})
