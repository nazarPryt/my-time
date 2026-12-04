import { HOME_BANK_ERRORS } from '@my-time/contracts'
import { expect, test } from './home-bank.fixtures'
import {
	API_BANK_TELEGRAM,
	API_BANK_TELEGRAM_LINK,
	enableHomeBank,
	holdBankResponse,
	MOCK_TELEGRAM_LINK,
	MOCK_TELEGRAM_OFF,
	MOCK_TELEGRAM_ON,
	mockBankResponse,
} from './home-bank.mocks'

test.beforeEach(async ({ page }) => {
	await enableHomeBank(page)
})

test.describe('Home Bank Telegram badge', () => {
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
		await homeBankPage.telegramBadge.click()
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
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: waiting for Start',
		)

		// The user taps Start in Telegram; the next status check sees the link.
		await mockBankResponse(page, API_BANK_TELEGRAM, MOCK_TELEGRAM_ON)
		await expect(homeBankPage.telegramStatus).toHaveText('Connected')
		await expect(homeBankPage.telegramDisconnect).toBeVisible()
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: connected',
		)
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
		await homeBankPage.telegramBadge.click()
		await homeBankPage.telegramConnect.click()
		await expect(homeBankPage.telegramError).toHaveText(
			HOME_BANK_ERRORS.TELEGRAM_NOT_CONFIGURED.message,
		)
		await expect(homeBankPage.telegramConnect).toBeEnabled()
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: something went wrong',
		)
	})

	test('disconnect asks first, then shows Not connected', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_TELEGRAM, MOCK_TELEGRAM_ON)
		const disconnected = await holdBankResponse(
			page,
			API_BANK_TELEGRAM,
			MOCK_TELEGRAM_OFF,
			{ method: 'DELETE' },
		)
		await homeBankPage.goto()
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: connected',
		)

		// The popover makes way for the dialog; cancelling returns to the badge.
		await homeBankPage.telegramBadge.click()
		await homeBankPage.telegramDisconnect.click()
		await expect(homeBankPage.telegram).toBeHidden()
		await homeBankPage.confirmDialogCancelBtn.click()
		await expect(homeBankPage.telegramBadge).toBeFocused()
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: connected',
		)

		await homeBankPage.telegramBadge.click()
		await homeBankPage.telegramDisconnect.click()
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: disconnecting',
		)
		disconnected.release()
		await expect(homeBankPage.telegramBadge).toHaveAccessibleName(
			'Telegram: not connected',
		)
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
		await expect(homeBankPage.telegramBadge).toHaveCount(0)
	})
})
