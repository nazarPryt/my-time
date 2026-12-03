import { type BankAccount, HOME_BANK_ERRORS } from '@my-time/contracts'
import type { Request } from '@playwright/test'
import {
	API_BANK_ACCOUNT_BY_ID,
	API_BANK_TRANSACTION_BY_ID,
	API_BANK_TRANSACTIONS,
	MOCK_CARD,
	MOCK_CASH,
	MOCK_GROCERIES,
	MOCK_RESTAURANTS,
	MOCK_SALARY,
	MOCK_SALARY_PAYMENT,
	MOCK_TODAY,
	MOCK_WEEKLY_SHOP,
	mockBankResponse,
	mockHomeBank,
} from '../../home-bank.mocks'
import { expect, test } from './wallet.fixtures'

test.use({ locale: 'en-US' })

const isWrite = (method: string) => (request: Request) =>
	request.method() === method

/** An account nothing was ever added to: its balance is still the opening one. */
const MOCK_SPARE: BankAccount = {
	...MOCK_CASH,
	id: 'a3333333-3333-4333-8333-333333333333',
	name: 'Spare',
	openingBalanceMinor: 1_000,
	balanceMinor: 1_000,
	createdAt: '2026-11-03T09:00:00.000Z',
}

test.describe('Wallet: accounts', () => {
	test('a card filters the feed and the panel to its account', async ({
		walletPage,
	}) => {
		await walletPage.goto()
		await expect(walletPage.allAccounts).toHaveAttribute('aria-pressed', 'true')
		await expect(walletPage.feedTitle).toHaveText('All accounts · November')
		await expect(walletPage.row(MOCK_SALARY_PAYMENT.id)).toBeVisible()
		await expect(walletPage.rowDetails(MOCK_WEEKLY_SHOP.id)).toHaveText(
			'Groceries · Main card',
		)
		await expect(walletPage.days.first()).toContainText('Yesterday')
		await expect(walletPage.panelTitle).toHaveText('November in EUR')
		await expect(walletPage.panelBig).toHaveText('+€2,087.50')
		await expect(walletPage.telegram).toBeVisible()
		await expect(walletPage.newAccount).toBeVisible()

		await walletPage.card(MOCK_CASH.id).click()
		await expect(walletPage.card(MOCK_CASH.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(walletPage.feedTitle).toHaveText('Cash · November')
		await expect(walletPage.feedEmpty).toBeVisible()
		await expect(walletPage.panelTitle).toHaveText('Cash')
		await expect(walletPage.panelBig).toHaveText('€45.00')
		await expect(walletPage.telegram).toBeHidden()

		await walletPage.card(MOCK_CARD.id).click()
		await expect(walletPage.feedTitle).toHaveText('Main card · November')
		await expect(walletPage.feedFlow).toHaveText('+€2,100.00-€12.50')
		// One account: rows no longer repeat its name.
		await expect(walletPage.rowDetails(MOCK_WEEKLY_SHOP.id)).toHaveText(
			'Groceries',
		)
		await expect(walletPage.panelIn).toHaveText('€2,100.00')
		await expect(walletPage.panelOut).toHaveText('€12.50')
		await expect(walletPage.topCategories).toHaveCount(1)
		await expect(walletPage.topCategories).toContainText('Groceries')

		await walletPage.allAccounts.click()
		await expect(walletPage.feedTitle).toHaveText('All accounts · November')
	})

	test('renames the chosen account', async ({ page, walletPage }) => {
		const renamed = { ...MOCK_CASH, name: 'Wallet' }
		await mockBankResponse(page, API_BANK_ACCOUNT_BY_ID, renamed, {
			method: 'PATCH',
		})
		await walletPage.goto()
		await walletPage.card(MOCK_CASH.id).click()
		const request = page.waitForRequest(isWrite('PATCH'))
		await walletPage.rename.click()
		await walletPage.accountName.fill('Wallet')
		await walletPage.accountSubmit.click()

		expect((await request).url()).toContain(MOCK_CASH.id)
		expect((await request).postDataJSON()).toEqual({ name: 'Wallet' })
		await expect(walletPage.accountDialog).toHaveCount(0)
		await expect(walletPage.card(MOCK_CASH.id)).toContainText('Wallet')
		await expect(walletPage.panelTitle).toHaveText('Wallet')
	})

	test('explains a delete the API refuses', async ({ page, walletPage }) => {
		await mockHomeBank(page, { accounts: [MOCK_CARD, MOCK_CASH, MOCK_SPARE] })
		await mockBankResponse(
			page,
			API_BANK_ACCOUNT_BY_ID,
			HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY,
			{ method: 'DELETE', status: 409 },
		)
		await walletPage.goto()

		// Cash's balance moved, so it surely has transactions: no delete.
		await walletPage.card(MOCK_CASH.id).click()
		await expect(walletPage.deleteAccountButton).toBeDisabled()
		await expect(walletPage.deleteNote).toBeVisible()

		// Spare looks untouched, but the API knows of older transactions.
		await walletPage.card(MOCK_SPARE.id).click()
		await expect(walletPage.deleteNote).toBeHidden()
		const request = page.waitForRequest(isWrite('DELETE'))
		await walletPage.deleteAccountButton.click()
		await walletPage.confirmDialogConfirmBtn.click()

		expect((await request).url()).toContain(MOCK_SPARE.id)
		await expect(walletPage.deleteError).toHaveText(
			HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY.message,
		)
		await expect(walletPage.card(MOCK_SPARE.id)).toBeVisible()

		// Another card doesn't carry the message.
		await walletPage.card(MOCK_CARD.id).click()
		await expect(walletPage.deleteError).toBeHidden()
	})
})

test.describe('Wallet: entries on a computer', () => {
	test('adds income by typing the amount', async ({ page, walletPage }) => {
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_SALARY_PAYMENT, {
			method: 'POST',
			status: 201,
		})
		await walletPage.goto()
		await walletPage.addIncome.click()
		await expect(walletPage.drawer).toBeVisible()
		await expect(walletPage.keypad).toBeHidden()
		await expect(walletPage.kind('income')).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(walletPage.drawerAccount(MOCK_CARD.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)

		// Nothing typed yet: Enter asks for an amount, then a category.
		await page.keyboard.press('Enter')
		await expect(walletPage.problem).toHaveText('Enter an amount')
		await page.keyboard.type('2100,5')
		await expect(walletPage.drawerAmount).toHaveText('+€2100.5')
		await page.keyboard.press('Backspace')
		await page.keyboard.type('75')
		await walletPage.save.click()
		await expect(walletPage.problem).toHaveText('Pick a category')

		await walletPage.drawerCategory(MOCK_SALARY.id).click()
		await walletPage.yesterday.click()
		await walletPage.drawerNote.fill(' November ')
		const request = page.waitForRequest(isWrite('POST'))
		await walletPage.drawerNote.press('Enter')

		expect((await request).postDataJSON()).toEqual({
			kind: 'income',
			amountMinor: 210_075,
			categoryId: MOCK_SALARY.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-25',
			note: 'November',
		})
		await expect(walletPage.drawer).toHaveCount(0)
	})

	test('edits a transaction from its row', async ({ page, walletPage }) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, MOCK_WEEKLY_SHOP, {
			method: 'PATCH',
		})
		await walletPage.goto()
		await walletPage.row(MOCK_WEEKLY_SHOP.id).click()
		await expect(walletPage.drawerAmount).toHaveText('−€12.50')
		await expect(walletPage.drawerCategory(MOCK_GROCERIES.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(walletPage.drawerNote).toHaveValue('weekly shop')
		await expect(walletPage.drawerDate).toHaveValue(MOCK_WEEKLY_SHOP.occurredOn)

		for (const _ of '12.50') await page.keyboard.press('Backspace')
		await page.keyboard.type('20')
		await walletPage.drawerCategory(MOCK_RESTAURANTS.id).click()
		await walletPage.drawerDate.fill('2026-11-20')
		const request = page.waitForRequest(isWrite('PATCH'))
		await walletPage.save.click()

		expect((await request).url()).toContain(MOCK_WEEKLY_SHOP.id)
		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 2_000,
			categoryId: MOCK_RESTAURANTS.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-20',
			note: 'weekly shop',
		})
		await expect(walletPage.drawer).toHaveCount(0)
	})

	test('deletes at once and undoes it', async ({ page, walletPage }) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_WEEKLY_SHOP, {
			method: 'POST',
			status: 201,
		})
		await walletPage.goto()
		await walletPage.row(MOCK_WEEKLY_SHOP.id).click()
		const deleted = page.waitForRequest(isWrite('DELETE'))
		await walletPage.deleteTransactionButton.click()

		expect((await deleted).url()).toContain(MOCK_WEEKLY_SHOP.id)
		await expect(walletPage.drawer).toHaveCount(0)
		await expect(page.getByText('Deleted Groceries -€12.50')).toBeVisible()

		const restored = page.waitForRequest(isWrite('POST'))
		await walletPage.undo.click()
		expect((await restored).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: MOCK_WEEKLY_SHOP.occurredOn,
			note: 'weekly shop',
		})
	})
})

test.describe('Wallet: entries on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

	test('adds an expense with the keypad on the chosen card', async ({
		page,
		walletPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_WEEKLY_SHOP, {
			method: 'POST',
			status: 201,
		})
		await walletPage.goto()
		await walletPage.card(MOCK_CASH.id).click()
		await walletPage.addExpense.click()
		await expect(walletPage.keypad).toBeVisible()
		await expect(walletPage.drawerAccount(MOCK_CASH.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)

		await walletPage.tapAmount('012.567')
		await expect(walletPage.drawerAmount).toHaveText('−€12.56')
		await walletPage.key('backspace').click()
		await expect(walletPage.drawerAmount).toHaveText('−€12.5')

		await walletPage.drawerCategory(MOCK_GROCERIES.id).click()
		const request = page.waitForRequest(isWrite('POST'))
		await walletPage.save.click()

		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CASH.id,
			occurredOn: MOCK_TODAY,
			note: null,
		})
		await expect(walletPage.drawer).toHaveCount(0)
	})
})
