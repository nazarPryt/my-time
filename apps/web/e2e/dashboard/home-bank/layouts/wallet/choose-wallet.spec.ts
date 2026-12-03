import { HOME_BANK_TEST_IDS } from '@/features/home-bank/test-ids'
import { mockUserSettings } from '../../../../support/user-settings.mocks'
import { SettingsPage } from '../../../settings/settings-page'
import { expect, test } from '../../home-bank.fixtures'
import { enableHomeBank, MOCK_CASH } from '../../home-bank.mocks'
import { WalletPage } from './wallet-page'

test.use({ locale: 'en-US' })

test('picking Wallet in Settings shows it on Home Bank', async ({
	page,
	homeBankPage: _,
}) => {
	await enableHomeBank(page)
	const patches = await mockUserSettings(page)
	const settings = new SettingsPage(page)
	const wallet = new WalletPage(page)

	await settings.goto()
	await expect(settings.homeBankLayout('wallet')).not.toBeChecked()
	await page.getByTestId(HOME_BANK_TEST_IDS.layoutOption('wallet')).click()
	await expect(settings.homeBankLayout('wallet')).toBeChecked()
	expect(patches.map((r) => r.postDataJSON())).toEqual([
		{ homeBank: { layout: 'wallet' } },
	])

	await wallet.goto()
	await expect(wallet.root).toBeVisible()
	await expect(wallet.card(MOCK_CASH.id)).toBeVisible()
	await expect(wallet.accounts).toHaveCount(0)
})
