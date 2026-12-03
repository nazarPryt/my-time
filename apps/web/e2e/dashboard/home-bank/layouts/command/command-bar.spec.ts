import { HOME_BANK_ERRORS } from '@my-time/contracts'
import type { Request } from '@playwright/test'
import {
	API_BANK_ACCOUNT_BY_ID,
	API_BANK_TRANSACTION_BY_ID,
	API_BANK_TRANSACTIONS,
	API_BANK_TRANSACTIONS_OF_MONTH,
	MOCK_CARD,
	MOCK_CASH,
	MOCK_GROCERIES,
	MOCK_RESTAURANTS,
	MOCK_SALARY,
	MOCK_SALARY_PAYMENT,
	MOCK_TODAY,
	MOCK_WEEKLY_SHOP,
	mockBankResponse,
} from '../../home-bank.mocks'
import { expect, test } from './command.fixtures'

test.use({ locale: 'en-US' })

const NEW_ID = 'b3333333-3333-4333-8333-333333333333'

const isWrite = (method: string) => (request: Request) =>
	request.method() === method && request.url().includes('/transactions')

test.describe('Command Bar: the month', () => {
	test('shows the tiles, the ledger, the accounts and the syntax', async ({
		commandPage,
	}) => {
		await commandPage.open()
		await expect(commandPage.commandMonth).toHaveText('Nov 2026')
		await expect(commandPage.total('out', 'EUR')).toHaveText('€12.50')
		await expect(commandPage.total('in', 'EUR')).toHaveText('€2,100.00')
		await expect(commandPage.total('net', 'EUR')).toHaveText('€2,087.50')
		await expect(commandPage.rowAmount(MOCK_WEEKLY_SHOP.id)).toHaveText(
			'-€12.50',
		)
		await expect(commandPage.rowAmount(MOCK_SALARY_PAYMENT.id)).toHaveText(
			'+€2,100.00',
		)
		await expect(commandPage.rowTelegram(MOCK_WEEKLY_SHOP.id)).toBeVisible()
		await expect(commandPage.rowTelegram(MOCK_SALARY_PAYMENT.id)).toHaveCount(0)
		await expect(commandPage.commandAccount(MOCK_CARD.id)).toContainText(
			'Default',
		)
		await expect(commandPage.cheatSheet).toContainText('How to type it')
	})

	test('says when a month has nothing yet', async ({ page, commandPage }) => {
		await commandPage.open()
		await mockBankResponse(page, API_BANK_TRANSACTIONS_OF_MONTH, [], {
			month: '2026-10',
		})
		await commandPage.commandPreviousMonth.click()
		await expect(commandPage.commandMonth).toHaveText('Oct 2026')
		await expect(commandPage.ledgerEmpty).toContainText('Nothing in October')
	})
})

test.describe('Command Bar: typing and saving', () => {
	test('reads a full expense line into chips and saves it', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS,
			{ ...MOCK_WEEKLY_SHOP, id: NEW_ID },
			{ method: 'POST', status: 201 },
		)
		await commandPage.open()
		await commandPage.type('12.50 resta cash yesterday pizza')

		await expect(commandPage.chip('kind')).toHaveText('Expense')
		await expect(commandPage.chip('amount')).toContainText('€12.50')
		await expect(commandPage.chip('category')).toContainText('Restaurants')
		await expect(commandPage.chip('account')).toContainText('Cash')
		await expect(commandPage.chip('day')).toContainText('Yesterday')
		await expect(commandPage.chip('note')).toContainText('pizza')

		const request = page.waitForRequest(isWrite('POST'))
		await commandPage.input.press('Enter')
		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_RESTAURANTS.id,
			accountId: MOCK_CASH.id,
			occurredOn: '2026-11-25',
			note: 'pizza',
		})
		await expect(commandPage.input).toHaveValue('')
		await expect(commandPage.toasts).toContainText('Added Groceries')
	})

	test('saves income from a "+" or from an income category', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_SALARY_PAYMENT, {
			method: 'POST',
			status: 201,
		})
		await commandPage.open()
		await commandPage.type('2100 salary')
		await expect(commandPage.chip('kind')).toContainText('Income')
		await expect(commandPage.chip('kind')).toContainText('from category')
		await expect(commandPage.submit).toHaveAccessibleName('Add income')

		await commandPage.input.fill('+2100 sal')
		await expect(commandPage.chip('kind')).not.toContainText('from category')
		const request = page.waitForRequest(isWrite('POST'))
		await commandPage.submit.click()
		expect((await request).postDataJSON()).toEqual({
			kind: 'income',
			amountMinor: 210_000,
			categoryId: MOCK_SALARY.id,
			accountId: MOCK_CARD.id,
			occurredOn: MOCK_TODAY,
			note: null,
		})
	})

	test('takes "12." as an amount on the way to 12.50', async ({
		commandPage,
	}) => {
		await commandPage.open()
		await commandPage.type('12.')
		await expect(commandPage.chip('amount')).toHaveAttribute(
			'data-tone',
			'plain',
		)
		await expect(commandPage.chip('amount')).toContainText('€12.00')
	})

	test('sends nothing for a line that doesn’t read', async ({
		page,
		commandPage,
	}) => {
		let writes = 0
		page.on('request', (r) => {
			if (r.method() === 'POST') writes++
		})
		await commandPage.open()
		await commandPage.type('abc groceries')
		await expect(commandPage.chip('amount')).toHaveText(/“abc” isn’t an amount/)
		await expect(commandPage.submit).toBeDisabled()
		await commandPage.input.press('Enter')

		await commandPage.input.fill('12 pets')
		await expect(commandPage.chip('category')).toContainText(
			'No category “pets”',
		)
		await commandPage.input.press('Enter')
		expect(writes).toBe(0)
		await expect(commandPage.input).toHaveValue('12 pets')
	})

	test('shows the API’s reason when a save fails', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS,
			HOME_BANK_ERRORS.INVALID_CATEGORY,
			{ method: 'POST', status: 400 },
		)
		await commandPage.open()
		await commandPage.typeAndSave('5 groceries')
		await expect(commandPage.saveError).toHaveText(
			HOME_BANK_ERRORS.INVALID_CATEGORY.message,
		)
		await expect(commandPage.input).toHaveValue('5 groceries')
	})

	test('fills the bar from an example', async ({ commandPage }) => {
		await commandPage.open()
		await commandPage.example('+2450 salary').click()
		await expect(commandPage.input).toHaveValue('+2450 salary')
		await expect(commandPage.input).toBeFocused()
		await expect(commandPage.chip('category')).toContainText('Salary')
	})

	test('"/" focuses the bar, but not while typing in a field', async ({
		page,
		commandPage,
	}) => {
		await commandPage.open()
		await expect(commandPage.input).not.toBeFocused()
		await page.keyboard.press('/')
		await expect(commandPage.input).toBeFocused()
		await expect(commandPage.input).toHaveValue('')

		await commandPage.input.fill('5 rest')
		await page.keyboard.press('/')
		await expect(commandPage.input).toHaveValue('5 rest/')
	})
})

test.describe('Command Bar: category suggestions', () => {
	test('lists the most used after the amount; arrows and Enter pick', async ({
		commandPage,
	}) => {
		await commandPage.open()
		await commandPage.type('12 ')
		await expect(commandPage.suggestions.getByRole('option')).toHaveText([
			'Salaryincome',
			'Groceries',
			'Restaurants',
		])
		await expect(commandPage.suggestion(MOCK_SALARY.id)).toHaveAttribute(
			'aria-selected',
			'true',
		)
		await commandPage.input.press('ArrowDown')
		await expect(commandPage.suggestion(MOCK_GROCERIES.id)).toHaveAttribute(
			'aria-selected',
			'true',
		)
		await commandPage.input.press('Enter')
		await expect(commandPage.input).toHaveValue('12 groceries ')
		await expect(commandPage.suggestions).toHaveCount(0)
	})

	test('Tab completes the first letters', async ({ commandPage }) => {
		await commandPage.open()
		await commandPage.type('5 res')
		await expect(commandPage.suggestions.getByRole('option')).toHaveText([
			'Restaurants',
		])
		await commandPage.input.press('Tab')
		await expect(commandPage.input).toHaveValue('5 restaurants ')
		await expect(commandPage.input).toBeFocused()
	})

	test('a click picks one', async ({ commandPage }) => {
		await commandPage.open()
		await commandPage.type('5 ')
		await commandPage.suggestion(MOCK_RESTAURANTS.id).click()
		await expect(commandPage.input).toHaveValue('5 restaurants ')
		await expect(commandPage.input).toBeFocused()
	})

	test('closes when the bar loses focus', async ({ page, commandPage }) => {
		await commandPage.open()
		await commandPage.type('5 ')
		await expect(commandPage.suggestions).toBeVisible()
		await page.getByTestId('home-bank-command-cheat-sheet').click()
		await expect(commandPage.suggestions).toHaveCount(0)
	})
})

test.describe('Command Bar: editing and deleting', () => {
	test('a click on a row puts its line in the bar and Enter saves it', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTION_BY_ID,
			{ ...MOCK_WEEKLY_SHOP, amountMinor: 1_400 },
			{ method: 'PATCH' },
		)
		await commandPage.open()
		await commandPage.rowEdit(MOCK_WEEKLY_SHOP.id).click()
		await expect(commandPage.input).toHaveValue(
			'12.50 groceries 24/11 weekly shop',
		)
		await expect(commandPage.input).toBeFocused()
		await expect(commandPage.editingTag).toBeVisible()
		await expect(commandPage.row(MOCK_WEEKLY_SHOP.id)).toHaveAttribute(
			'data-editing',
			'true',
		)
		await expect(commandPage.submit).toHaveAccessibleName('Save')

		await commandPage.input.fill('14 groceries 24/11 weekly shop')
		const request = page.waitForRequest(isWrite('PATCH'))
		await commandPage.input.press('Enter')
		const sent = await request
		expect(sent.url()).toContain(MOCK_WEEKLY_SHOP.id)
		expect(sent.postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_400,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-24',
			note: 'weekly shop',
		})
		await expect(commandPage.input).toHaveValue('')
		await expect(commandPage.editingTag).toHaveCount(0)
	})

	test('Esc cancels editing', async ({ commandPage }) => {
		await commandPage.open()
		await commandPage.rowEdit(MOCK_SALARY_PAYMENT.id).click()
		await expect(commandPage.input).toHaveValue('2100 salary yesterday')
		await commandPage.input.press('Escape')
		await expect(commandPage.input).toHaveValue('')
		await expect(commandPage.editingTag).toHaveCount(0)
		await expect(commandPage.row(MOCK_SALARY_PAYMENT.id)).toHaveAttribute(
			'data-editing',
			'false',
		)
	})

	test('deletes a row at once and Undo brings it back', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_WEEKLY_SHOP, {
			method: 'POST',
			status: 201,
		})
		await commandPage.open()
		await commandPage.row(MOCK_WEEKLY_SHOP.id).hover()
		const deleted = page.waitForRequest(isWrite('DELETE'))
		await commandPage.rowDelete(MOCK_WEEKLY_SHOP.id).click()
		expect((await deleted).url()).toContain(MOCK_WEEKLY_SHOP.id)
		await expect(commandPage.toasts).toContainText('Deleted Groceries -€12.50')

		const restored = page.waitForRequest(isWrite('POST'))
		await commandPage.undoButton.click()
		expect((await restored).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-24',
			note: 'weekly shop',
		})
	})

	test('deletes the row being edited from the bar', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await commandPage.open()
		await commandPage.rowEdit(MOCK_WEEKLY_SHOP.id).click()
		const deleted = page.waitForRequest(isWrite('DELETE'))
		await commandPage.deleteEditing.click()
		expect((await deleted).url()).toContain(MOCK_WEEKLY_SHOP.id)
		await expect(commandPage.input).toHaveValue('')
		await expect(commandPage.undoButton).toBeVisible()
	})
})

test.describe('Command Bar: accounts', () => {
	test('adds and renames accounts with the shared dialog', async ({
		page,
		commandPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_ACCOUNT_BY_ID,
			{ ...MOCK_CASH, name: 'Wallet' },
			{ method: 'PATCH' },
		)
		await commandPage.open()
		await commandPage.commandAddAccount.click()
		await expect(commandPage.accountDialog).toContainText('New account')
		await page.keyboard.press('Escape')

		await commandPage.commandAccountMenu(MOCK_CASH.id).click()
		await commandPage.commandAccountRename.click()
		await commandPage.accountName.fill('Wallet')
		await commandPage.accountSubmit.click()
		await expect(commandPage.commandAccount(MOCK_CASH.id)).toContainText(
			'Wallet',
		)
	})
})
