import { HOME_BANK_ERRORS } from '@my-time/contracts'
import {
	MOCK_LOGIN_SUCCESS,
	mockLoginResponse,
} from '../../auth/login/login.mocks'
import { mockLogoutResponse } from '../../auth/logout/logout.mocks'
import { DASHBOARD_PATH } from '../home/home-page'
import { expect, test } from './home-bank.fixtures'
import {
	API_BANK_ACCOUNT_BY_ID,
	API_BANK_ACCOUNTS,
	enableHomeBank,
	holdBankResponse,
	MOCK_ACCOUNTS,
	MOCK_CARD,
	MOCK_CASH,
	MOCK_CATEGORIES,
	MOCK_SALARY_PAYMENT,
	MOCK_WEEKLY_SHOP,
	mockBankResponse,
	mockHomeBank,
} from './home-bank.mocks'
import { HOME_BANK_PATH } from './home-bank-page'

// Money is formatted with the browser's locale; pin it so the strings below hold.
test.use({ locale: 'en-US' })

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

test.describe('Home Bank overview', () => {
	test.beforeEach(async ({ page }) => {
		await enableHomeBank(page)
	})

	test('shows balances, the month totals and its transactions', async ({
		homeBankPage,
	}) => {
		await homeBankPage.goto()

		await expect(homeBankPage.accountCardName(MOCK_CARD.id)).toHaveText(
			'Main card',
		)
		await expect(homeBankPage.accountBalance(MOCK_CARD.id)).toHaveText(
			'€843.20',
		)
		await expect(homeBankPage.accountDefaultBadge(MOCK_CARD.id)).toBeVisible()
		await expect(homeBankPage.accountBalance(MOCK_CASH.id)).toHaveText('€45.00')
		await expect(homeBankPage.accountDefaultBadge(MOCK_CASH.id)).toHaveCount(0)

		await expect(homeBankPage.month).toHaveText('November 2026')
		await expect(homeBankPage.totalIncome('EUR')).toHaveText('€2,100.00')
		await expect(homeBankPage.totalExpense('EUR')).toHaveText('€12.50')
		await expect(homeBankPage.totalNet('EUR')).toHaveText('€2,087.50')

		await expect(
			homeBankPage.transactionAmount(MOCK_SALARY_PAYMENT.id),
		).toHaveText('+€2,100.00')
		await expect(
			homeBankPage.transactionAmount(MOCK_WEEKLY_SHOP.id),
		).toHaveText('-€12.50')
	})

	test('first visit asks for an account, then shows it', async ({
		page,
		homeBankPage,
	}) => {
		const created = {
			...MOCK_CARD,
			currency: 'USD' as const,
			balanceMinor: 25_000,
		}
		await mockHomeBank(page, { accounts: [], categories: [], transactions: [] })
		await mockBankResponse(page, API_BANK_ACCOUNTS, created, {
			method: 'POST',
			status: 201,
		})
		await homeBankPage.goto()
		await expect(homeBankPage.firstAccount).toBeVisible()
		await expect(homeBankPage.addTransactionButton).toHaveCount(0)

		await mockHomeBank(page, {
			accounts: [created],
			categories: MOCK_CATEGORIES,
			transactions: [],
		})
		const request = page.waitForRequest(
			(r) => r.method() === 'POST' && r.url().endsWith('/home-bank/accounts'),
		)
		await homeBankPage.fillAccountForm({
			name: 'Main card',
			currency: 'USD',
			openingBalance: '250',
		})

		expect((await request).postDataJSON()).toEqual({
			name: 'Main card',
			currency: 'USD',
			openingBalanceMinor: 25_000,
		})
		await expect(homeBankPage.accountBalance(created.id)).toHaveText('$250.00')
		await expect(homeBankPage.firstAccount).toHaveCount(0)
		await expect(homeBankPage.transactionsEmpty).toBeVisible()
	})

	test('rejects an opening balance it can’t read, without a request', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { accounts: [] })
		let posts = 0
		page.on('request', (r) => {
			if (r.method() === 'POST') posts++
		})
		await homeBankPage.goto()
		await homeBankPage.fillAccountForm({
			name: 'Cash',
			openingBalance: '1.234',
		})
		await expect(homeBankPage.firstAccount).toContainText(
			'Enter an amount like 250.00',
		)
		expect(posts).toBe(0)
	})

	test('shows the API’s message when the name is taken', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_ACCOUNTS,
			HOME_BANK_ERRORS.ACCOUNT_NAME_TAKEN,
			{ method: 'POST', status: 409 },
		)
		await homeBankPage.goto()
		await homeBankPage.addAccountButton.click()
		await homeBankPage.fillAccountForm({ name: 'cash' })
		await expect(homeBankPage.accountFormError).toHaveText(
			HOME_BANK_ERRORS.ACCOUNT_NAME_TAKEN.message,
		)
		await expect(homeBankPage.accountDialog).toBeVisible()
	})

	test('renames an account', async ({ page, homeBankPage }) => {
		const renamed = { ...MOCK_CASH, name: 'Wallet' }
		await mockBankResponse(page, API_BANK_ACCOUNT_BY_ID, renamed, {
			method: 'PATCH',
		})
		await homeBankPage.goto()
		const request = page.waitForRequest((r) => r.method() === 'PATCH')
		await homeBankPage.renameAccount(MOCK_CASH.id, 'Wallet')

		expect((await request).url()).toContain(MOCK_CASH.id)
		expect((await request).postDataJSON()).toEqual({ name: 'Wallet' })
		await expect(homeBankPage.accountDialog).toHaveCount(0)
		await expect(homeBankPage.accountCardName(MOCK_CASH.id)).toHaveText(
			'Wallet',
		)
	})

	test('explains why an account with transactions can’t be deleted', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_ACCOUNT_BY_ID,
			HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY,
			{ method: 'DELETE', status: 409 },
		)
		await homeBankPage.goto()
		await homeBankPage.deleteAccount(MOCK_CARD.id)
		await expect(homeBankPage.actionError).toHaveText(
			HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY.message,
		)
		await expect(homeBankPage.account(MOCK_CARD.id)).toBeVisible()
	})

	test('deletes an empty account', async ({ page, homeBankPage }) => {
		await mockBankResponse(page, API_BANK_ACCOUNT_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await homeBankPage.goto()
		await expect(homeBankPage.account(MOCK_CASH.id)).toBeVisible()

		await mockHomeBank(page, { accounts: [MOCK_CARD] })
		const request = page.waitForRequest((r) => r.method() === 'DELETE')
		await homeBankPage.deleteAccount(MOCK_CASH.id)

		expect((await request).url()).toContain(MOCK_CASH.id)
		await expect(homeBankPage.account(MOCK_CASH.id)).toHaveCount(0)
	})

	test('shows an error with a retry when the balances fail to load', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_ACCOUNTS, {}, { status: 500 })
		await homeBankPage.goto()
		await expect(homeBankPage.error).toBeVisible()
		await expect(homeBankPage.firstAccount).toHaveCount(0)
		await expect(homeBankPage.summary).toHaveCount(0)

		await mockBankResponse(page, API_BANK_ACCOUNTS, MOCK_ACCOUNTS)
		await homeBankPage.retry.click()
		await expect(homeBankPage.account(MOCK_CARD.id)).toBeVisible()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()
		await expect(homeBankPage.error).toHaveCount(0)
	})
})

test.describe('Home Bank after signing out', () => {
	test.beforeEach(async ({ page }) => {
		await enableHomeBank(page)
		await mockLogoutResponse(page)
		await mockLoginResponse(page, 200, MOCK_LOGIN_SUCCESS)
	})

	test('the next account never sees the previous one’s data', async ({
		page,
		homeBankPage,
	}) => {
		const theirs = { ...MOCK_CASH, id: 'a3333333-3333-4333-8333-333333333333' }
		await homeBankPage.goto()
		await expect(homeBankPage.account(MOCK_CARD.id)).toBeVisible()

		await mockHomeBank(page, { accounts: [theirs], transactions: [] })
		const accounts = await holdBankResponse(page, API_BANK_ACCOUNTS, [theirs])
		await homeBankPage.switchAccount('other@example.com', 'password123')
		await homeBankPage.navLink('home-bank').click()

		await expect(homeBankPage.loading).toBeVisible()
		await expect(homeBankPage.account(MOCK_CARD.id)).toHaveCount(0)
		accounts.release()
		await expect(homeBankPage.account(theirs.id)).toBeVisible()
		await expect(homeBankPage.account(MOCK_CARD.id)).toHaveCount(0)
	})
})
