import { HOME_BANK_ERRORS } from '@my-time/contracts'
import {
	API_BANK_ACCOUNT_BY_ID,
	MOCK_CARD,
	MOCK_CASH,
	mockBankResponse,
} from '../../home-bank.mocks'
import { expect, test } from './ledger.fixtures'
import { openLedgerMocks } from './ledger.mocks'

test.use({ locale: 'en-US' })

test.describe('Quick Ledger: accounts', () => {
	test('lists each account with its balance', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await expect(ledgerPage.accountRow(MOCK_CARD.id)).toContainText('Main card')
		await expect(ledgerPage.accountRow(MOCK_CARD.id)).toContainText('Default')
		await expect(ledgerPage.accountRow(MOCK_CARD.id)).toContainText('€843.20')
		await expect(ledgerPage.accountRow(MOCK_CASH.id)).toContainText('€45.00')
		await expect(ledgerPage.pills).toHaveCount(0)
	})

	test('New account opens the account dialog', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.addAccount.click()
		await expect(ledgerPage.accountDialog).toContainText('New account')
	})

	test('renames an account from its menu', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await mockBankResponse(
			page,
			API_BANK_ACCOUNT_BY_ID,
			{ ...MOCK_CASH, name: 'Wallet' },
			{ method: 'PATCH' },
		)
		await ledgerPage.open()

		await ledgerPage.ledgerAccountMenu(MOCK_CASH.id).click()
		await ledgerPage.ledgerAccountRename.click()
		const request = page.waitForRequest((r) => r.method() === 'PATCH')
		await ledgerPage.accountName.fill('Wallet')
		await ledgerPage.accountSubmit.click()
		expect((await request).postDataJSON()).toEqual({ name: 'Wallet' })
		await expect(ledgerPage.accountRow(MOCK_CASH.id)).toContainText('Wallet')
	})

	test('shows why the API refused to delete an account', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await mockBankResponse(
			page,
			API_BANK_ACCOUNT_BY_ID,
			HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY,
			{ method: 'DELETE', status: 409 },
		)
		await ledgerPage.open()

		await ledgerPage.ledgerAccountMenu(MOCK_CASH.id).click()
		await ledgerPage.ledgerAccountDelete.click()
		await ledgerPage.confirmDialogConfirmBtn.click()
		await expect(ledgerPage.accountError).toHaveText(
			HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY.message,
		)
		await expect(ledgerPage.accountRow(MOCK_CASH.id)).toBeVisible()
	})
})
