import { HOME_BANK_ERRORS } from '@my-time/contracts'
import { expect, test } from './home-bank.fixtures'
import {
	API_BANK_TELEGRAM,
	API_BANK_TELEGRAM_LINK,
	enableHomeBank,
	MOCK_TELEGRAM_LINK,
	MOCK_TELEGRAM_OFF,
	MOCK_TELEGRAM_ON,
	mockBankResponse,
} from './home-bank.mocks'

test.beforeEach(async ({ page }) => {
	await enableHomeBank(page)
})

test.describe('Home Bank Telegram card', () => {
	test('connect opens the bot and shows Connected once the chat is linked', async ({
		page,
		context,
		homeBankPage,
	}) => {
		// Answer the popup locally; tests never contact Telegram.
		await context.route(MOCK_TELEGRAM_LINK, (route) =>
			route.fulfill({
				body: '<html>Test Telegram</html>',
				contentType: 'text/html',
			}),
		)
		await mockBankResponse(
			page,
			API_BANK_TELEGRAM_LINK,
			{ deepLink: MOCK_TELEGRAM_LINK },
			{ method: 'POST' },
		)
		await homeBankPage.goto()
		await expect(homeBankPage.telegramStatus).toHaveText('Not connected')

		const popup = context.waitForEvent('page')
		await homeBankPage.telegramConnect.click()
		const telegram = await popup
		await expect(telegram).toHaveURL(MOCK_TELEGRAM_LINK)
		await expect(homeBankPage.telegramPending).toBeVisible()
		await expect(homeBankPage.telegramOpenLink).toHaveAttribute(
			'href',
			MOCK_TELEGRAM_LINK,
		)
		await expect(homeBankPage.telegramConnect).toBeEnabled()

		// The user taps Start in Telegram; the next status check sees the link.
		await mockBankResponse(page, API_BANK_TELEGRAM, MOCK_TELEGRAM_ON)
		await expect(homeBankPage.telegramStatus).toHaveText('Connected')
		await expect(homeBankPage.telegramDisconnect).toBeVisible()
		await telegram.close()
	})

	test('shows why connecting failed when the server has no bot', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TELEGRAM_LINK,
			HOME_BANK_ERRORS.TELEGRAM_NOT_CONFIGURED,
			{ method: 'POST', status: 503 },
		)
		await homeBankPage.goto()
		await homeBankPage.telegramConnect.click()
		await expect(homeBankPage.telegramError).toHaveText(
			HOME_BANK_ERRORS.TELEGRAM_NOT_CONFIGURED.message,
		)
		await expect(homeBankPage.telegramConnect).toBeEnabled()
	})

	test('disconnect asks first, then shows Not connected', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_TELEGRAM, MOCK_TELEGRAM_ON)
		await mockBankResponse(page, API_BANK_TELEGRAM, MOCK_TELEGRAM_OFF, {
			method: 'DELETE',
		})
		await homeBankPage.goto()

		await homeBankPage.telegramDisconnect.click()
		await homeBankPage.confirmDialogCancelBtn.click()
		await expect(homeBankPage.telegramStatus).toHaveText('Connected')

		await homeBankPage.telegramDisconnect.click()
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect(homeBankPage.telegramStatus).toHaveText('Not connected')
	})

	test('is hidden while the server runs without the bot', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_TELEGRAM, {
			connected: false,
			available: false,
		})
		await homeBankPage.goto()
		await expect(homeBankPage.accounts).toBeVisible()
		await expect(homeBankPage.telegram).toHaveCount(0)
	})
})
