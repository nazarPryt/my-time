import { SettingsPage } from '../../../settings/settings-page'
import { enableHomeBank } from '../../home-bank.mocks'
import { expect, test } from './ledger.fixtures'
import { mockLedgerBank } from './ledger.mocks'

test.describe('Quick Ledger: choosing it', () => {
	test('picked in Settings, it is what Home Bank shows', async ({
		page,
		ledgerPage,
	}) => {
		await enableHomeBank(page)
		await mockLedgerBank(page)
		const settingsPage = new SettingsPage(page)
		await page.clock.setFixedTime(new Date('2026-11-26T12:00:00'))
		await settingsPage.goto()

		const patch = page.waitForRequest((r) => r.method() === 'PATCH')
		await page.getByTestId('home-bank-layout-option-ledger').click()
		expect((await patch).postDataJSON()).toEqual({
			homeBank: { layout: 'ledger' },
		})
		await expect(settingsPage.homeBankLayout('ledger')).toBeChecked()
		await expect(
			page.getByTestId('home-bank-layout-option-ledger'),
		).toContainText('Quick Ledger')

		await settingsPage.navLink('home-bank').click()
		await expect(ledgerPage.ledger).toBeVisible()
		await expect(ledgerPage.composer).toBeVisible()
	})
})
