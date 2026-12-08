import type { HomeBankLayout } from '@my-time/contracts'
import type { Page } from '@playwright/test'
import { HOME_BANK_TEST_IDS as T } from '@/features/home-bank/test-ids'
import {
	API_USER_SETTINGS,
	mockUserSettings,
} from '../../support/user-settings.mocks'
import { expect, test } from './home-bank.fixtures'
import { enableHomeBank } from './home-bank.mocks'
import { WalletPage } from './layouts/wallet/wallet-page'

test.use({ locale: 'en-US' })

/** The radio inside a layout's button in the header switcher. */
function radio(page: Page, layout: HomeBankLayout) {
	return page.getByTestId(T.layoutSwitch(layout)).getByRole('radio')
}

test.describe('Home Bank layout switcher', () => {
	test('switches the layout from the header and saves it', async ({
		page,
		homeBankPage,
	}) => {
		await enableHomeBank(page)
		const patches = await mockUserSettings(page)
		const wallet = new WalletPage(page)

		await homeBankPage.goto()
		await expect(radio(page, 'classic')).toBeChecked()

		await page.getByTestId(T.layoutSwitch('wallet')).click()
		await expect(wallet.root).toBeVisible()
		await expect(radio(page, 'wallet')).toBeChecked()
		expect(patches.map((r) => r.postDataJSON())).toEqual([
			{ homeBank: { layout: 'wallet' } },
		])

		await page.reload()
		await expect(wallet.root).toBeVisible()
	})

	test('arrow keys step to the next layout', async ({ page, homeBankPage }) => {
		await enableHomeBank(page)
		const patches = await mockUserSettings(page)

		await homeBankPage.goto()
		await radio(page, 'classic').focus()
		await page.keyboard.press('ArrowRight')

		await expect(radio(page, 'ledger')).toBeFocused()
		await expect(radio(page, 'ledger')).toBeChecked()
		expect(patches.map((r) => r.postDataJSON())).toEqual([
			{ homeBank: { layout: 'ledger' } },
		])
	})

	test('a failed save puts the old layout back', async ({
		page,
		homeBankPage,
	}) => {
		await enableHomeBank(page)
		await mockUserSettings(page)
		await page.route(API_USER_SETTINGS, (route) =>
			route.request().method() === 'PATCH'
				? route.fulfill({ status: 500, body: '{}' })
				: route.fallback(),
		)

		await homeBankPage.goto()
		await page.getByTestId(T.layoutSwitch('wallet')).click()

		await expect(page.getByText("Couldn't save the layout")).toBeVisible()
		await expect(radio(page, 'classic')).toBeChecked()
	})
})
