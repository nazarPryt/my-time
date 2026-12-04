import { HOME_BANK_ERRORS } from '@my-time/contracts'
import { expect, test } from './home-bank.fixtures'
import {
	API_BANK_CATEGORIES,
	API_BANK_SUMMARY,
	API_BANK_TRANSACTION_BY_ID,
	API_BANK_TRANSACTIONS,
	API_BANK_TRANSACTIONS_OF_MONTH,
	emptySummary,
	enableHomeBank,
	holdBankResponse,
	MOCK_CARD,
	MOCK_CASH,
	MOCK_GROCERIES,
	MOCK_MONTH,
	MOCK_RESTAURANTS,
	MOCK_SALARY,
	MOCK_SALARY_PAYMENT,
	MOCK_TODAY,
	MOCK_TRANSACTIONS,
	MOCK_WEEKLY_SHOP,
	mockBankResponse,
	mockHomeBank,
} from './home-bank.mocks'

test.use({ locale: 'en-US' })

test.beforeEach(async ({ page }) => {
	await enableHomeBank(page)
})

const isWrite = (method: string) => (r: { method: () => string }) =>
	r.method() === method

test.describe('Adding a transaction', () => {
	test('saves an expense on the default account, dated today', async ({
		page,
		homeBankPage,
	}) => {
		const saved = {
			...MOCK_WEEKLY_SHOP,
			id: 'b3333333-3333-4333-8333-333333333333',
		}
		await mockBankResponse(page, API_BANK_TRANSACTIONS, saved, {
			method: 'POST',
			status: 201,
		})
		await homeBankPage.goto()
		const request = page.waitForRequest(isWrite('POST'))
		await homeBankPage.addTransaction({
			amount: '12,5',
			categoryId: MOCK_GROCERIES.id,
			note: ' weekly shop ',
		})

		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: MOCK_TODAY,
			note: 'weekly shop',
		})
		await expect(homeBankPage.transactionDialog).toHaveCount(0)
	})

	test('saves income on another account and day', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_WEEKLY_SHOP, {
			method: 'POST',
			status: 201,
		})
		await homeBankPage.goto()
		const request = page.waitForRequest(isWrite('POST'))
		await homeBankPage.addTransaction({
			kind: 'income',
			amount: '2100',
			categoryId: MOCK_SALARY.id,
			accountId: MOCK_CASH.id,
			date: '2026-11-01',
		})

		expect((await request).postDataJSON()).toEqual({
			kind: 'income',
			amountMinor: 210_000,
			categoryId: MOCK_SALARY.id,
			accountId: MOCK_CASH.id,
			occurredOn: '2026-11-01',
			note: null,
		})
	})

	test('offers only the categories of the chosen kind', async ({
		homeBankPage,
	}) => {
		await homeBankPage.goto()
		await homeBankPage.addTransactionButton.click()
		await homeBankPage.category.click()
		await expect(homeBankPage.categoryOption(MOCK_GROCERIES.id)).toBeVisible()
		await expect(homeBankPage.categoryOption(MOCK_SALARY.id)).toHaveCount(0)
		await homeBankPage.categoryOption(MOCK_GROCERIES.id).click()

		await homeBankPage.incomeButton.click()
		await expect(homeBankPage.category).toContainText('Choose a category')
		await homeBankPage.category.click()
		await expect(homeBankPage.categoryOption(MOCK_SALARY.id)).toBeVisible()
		await expect(homeBankPage.categoryOption(MOCK_GROCERIES.id)).toHaveCount(0)
	})

	test('sends nothing until the amount and category are valid', async ({
		page,
		homeBankPage,
	}) => {
		let writes = 0
		page.on('request', (r) => {
			if (r.method() === 'POST') writes++
		})
		await homeBankPage.goto()
		await homeBankPage.addTransactionButton.click()
		await homeBankPage.fillTransactionForm({ amount: '0' })
		await homeBankPage.transactionSubmit.click()
		await expect(homeBankPage.transactionDialog).toContainText(
			'Enter an amount above 0',
		)
		await expect(homeBankPage.transactionDialog).toContainText(
			'Choose a category',
		)
		expect(writes).toBe(0)
	})

	test('adds a new category and selects it', async ({ page, homeBankPage }) => {
		const pets = {
			id: 'c4444444-4444-4444-8444-444444444444',
			name: 'Pets',
			kind: 'expense' as const,
		}
		await mockBankResponse(page, API_BANK_CATEGORIES, pets, {
			method: 'POST',
			status: 201,
		})
		await homeBankPage.goto()
		await homeBankPage.addTransactionButton.click()
		await homeBankPage.newCategoryButton.click()
		const request = page.waitForRequest(isWrite('POST'))
		await homeBankPage.newCategoryName.fill('Pets')
		await homeBankPage.newCategorySave.click()

		expect((await request).postDataJSON()).toEqual({
			name: 'Pets',
			kind: 'expense',
		})
		await expect(homeBankPage.category).toHaveText('Pets')
	})

	test('shows why a new category was refused', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_CATEGORIES,
			HOME_BANK_ERRORS.CATEGORY_NAME_TAKEN,
			{ method: 'POST', status: 409 },
		)
		await homeBankPage.goto()
		await homeBankPage.addTransactionButton.click()
		await homeBankPage.newCategoryButton.click()
		await homeBankPage.newCategoryName.fill('groceries')
		await homeBankPage.newCategorySave.click()
		await expect(homeBankPage.newCategoryError).toHaveText(
			HOME_BANK_ERRORS.CATEGORY_NAME_TAKEN.message,
		)
	})

	test('keeps the dialog open with the API’s message on failure', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS,
			HOME_BANK_ERRORS.INVALID_CATEGORY,
			{ method: 'POST', status: 400 },
		)
		await homeBankPage.goto()
		await homeBankPage.addTransaction({
			amount: '5',
			categoryId: MOCK_RESTAURANTS.id,
		})
		await expect(homeBankPage.transactionFormError).toHaveText(
			HOME_BANK_ERRORS.INVALID_CATEGORY.message,
		)
		await expect(homeBankPage.transactionDialog).toBeVisible()
	})
})

test.describe('Editing and deleting', () => {
	test('opens a transaction filled in and saves the change', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTION_BY_ID,
			{ ...MOCK_WEEKLY_SHOP, amountMinor: 1_475 },
			{ method: 'PATCH' },
		)
		await homeBankPage.goto()
		await homeBankPage.transactionEdit(MOCK_WEEKLY_SHOP.id).click()
		await expect(homeBankPage.amount).toHaveValue('12.50')
		await expect(homeBankPage.category).toHaveText('Groceries')
		await expect(homeBankPage.date).toHaveAttribute(
			'data-value',
			MOCK_WEEKLY_SHOP.occurredOn,
		)
		await expect(homeBankPage.date).toHaveText('Tue, 24 Nov 2026')
		await expect(homeBankPage.note).toHaveValue('weekly shop')

		await mockHomeBank(page, {
			transactions: [{ ...MOCK_WEEKLY_SHOP, amountMinor: 1_475 }],
		})
		const request = page.waitForRequest(isWrite('PATCH'))
		await homeBankPage.amount.fill('14.75')
		await homeBankPage.transactionSubmit.click()

		expect((await request).url()).toContain(MOCK_WEEKLY_SHOP.id)
		expect((await request).postDataJSON()).toMatchObject({ amountMinor: 1_475 })
		await expect(homeBankPage.transactionDialog).toHaveCount(0)
		await expect(
			homeBankPage.transactionAmount(MOCK_WEEKLY_SHOP.id),
		).toHaveText('-€14.75')
	})

	test('deletes a transaction after confirming', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await homeBankPage.goto()
		await homeBankPage.transactionDelete(MOCK_WEEKLY_SHOP.id).click()
		await homeBankPage.confirmDialogCancelBtn.click()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()

		await mockHomeBank(page, { transactions: [] })
		const request = page.waitForRequest(isWrite('DELETE'))
		await homeBankPage.deleteTransaction(MOCK_WEEKLY_SHOP.id)

		expect((await request).url()).toContain(MOCK_WEEKLY_SHOP.id)
		await expect(homeBankPage.transactionsEmpty).toBeVisible()
	})
})

test.describe('Month switcher', () => {
	test('loads the previous and next month', async ({ page, homeBankPage }) => {
		await mockBankResponse(page, API_BANK_TRANSACTIONS_OF_MONTH, [], {
			month: '2026-10',
		})
		await mockBankResponse(page, API_BANK_SUMMARY, emptySummary('2026-10'), {
			month: '2026-10',
		})
		await homeBankPage.goto()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()

		const october = page.waitForRequest((r) =>
			r.url().includes('/home-bank/summary?month=2026-10'),
		)
		await homeBankPage.previousMonth.click()
		await october
		await expect(homeBankPage.month).toHaveText('October 2026')
		await expect(homeBankPage.transactionsEmpty).toBeVisible()
		await expect(homeBankPage.totalIncome('EUR')).toHaveText('€0.00')

		await homeBankPage.nextMonth.click()
		await expect(homeBankPage.month).toHaveText('November 2026')
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()
	})

	test('a delete that finishes mid-switch leaves the new month shown, not dimmed', async ({
		page,
		homeBankPage,
	}) => {
		const deleted = await holdBankResponse(
			page,
			API_BANK_TRANSACTION_BY_ID,
			undefined,
			{ method: 'DELETE', status: 204 },
		)
		const october = await holdBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			[],
			{ month: '2026-10' },
		)
		await mockBankResponse(page, API_BANK_SUMMARY, emptySummary('2026-10'), {
			month: '2026-10',
		})
		await homeBankPage.goto()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()

		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			[MOCK_SALARY_PAYMENT],
			{ month: MOCK_MONTH },
		)
		await homeBankPage.deleteTransaction(MOCK_WEEKLY_SHOP.id)
		await homeBankPage.previousMonth.click()
		await expect(homeBankPage.month).toHaveText('October 2026')
		await expect(homeBankPage.monthTotals).toHaveAttribute('aria-busy', 'true')

		const deleteDone = page.waitForResponse((r) =>
			isWrite('DELETE')(r.request()),
		)
		deleted.release()
		await deleteDone
		october.release()

		await expect(homeBankPage.transactionsEmpty).toBeVisible()
		await expect(homeBankPage.month).toHaveText('October 2026')
		await expect(homeBankPage.totalIncome('EUR')).toHaveText('€0.00')
		await expect(homeBankPage.monthTotals).toHaveAttribute('aria-busy', 'false')
		await expect(homeBankPage.transactionsSection).toHaveAttribute(
			'aria-busy',
			'false',
		)

		// Held, so a stale copy of November with the deleted row would stay on screen.
		const november = await holdBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			[MOCK_SALARY_PAYMENT],
			{ month: MOCK_MONTH },
		)
		await homeBankPage.nextMonth.click()
		await expect(homeBankPage.month).toHaveText('November 2026')
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toHaveCount(0)
		november.release()
		await expect(homeBankPage.transaction(MOCK_SALARY_PAYMENT.id)).toBeVisible()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toHaveCount(0)
	})
})

test.describe('A month that fails to load', () => {
	test('shows its error without rows, then loads on retry', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			{},
			{ status: 500 },
		)
		await homeBankPage.goto()
		await expect(homeBankPage.monthError).toBeVisible()
		await expect(homeBankPage.account(MOCK_CARD.id)).toBeVisible()
		await expect(homeBankPage.transactionsSection).toHaveCount(0)

		const november = await holdBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			MOCK_TRANSACTIONS,
		)
		await homeBankPage.retryMonth.click()
		await expect(homeBankPage.monthLoading).toBeVisible()
		await expect(homeBankPage.loading).toHaveCount(0)
		await expect(homeBankPage.account(MOCK_CARD.id)).toBeVisible()
		november.release()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()
		await expect(homeBankPage.monthError).toHaveCount(0)
	})

	test('switching away keeps the balances on screen', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			{},
			{ status: 500, month: MOCK_MONTH },
		)
		const october = await holdBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			[],
			{ month: '2026-10' },
		)
		await mockBankResponse(page, API_BANK_SUMMARY, emptySummary('2026-10'), {
			month: '2026-10',
		})
		await homeBankPage.goto()
		await expect(homeBankPage.monthError).toBeVisible()

		await homeBankPage.previousMonth.click()
		await expect(homeBankPage.monthLoading).toBeVisible()
		await expect(homeBankPage.loading).toHaveCount(0)
		await expect(homeBankPage.account(MOCK_CARD.id)).toBeVisible()
		october.release()
		await expect(homeBankPage.month).toHaveText('October 2026')
		await expect(homeBankPage.transactionsEmpty).toBeVisible()
		await expect(homeBankPage.monthError).toHaveCount(0)
	})

	test('a reload that fails keeps the rows and offers a retry', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await homeBankPage.goto()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toBeVisible()

		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			{},
			{ status: 500 },
		)
		await homeBankPage.deleteTransaction(MOCK_WEEKLY_SHOP.id)
		await expect(homeBankPage.monthError).toBeVisible()
		await expect(homeBankPage.transaction(MOCK_SALARY_PAYMENT.id)).toBeVisible()

		const reload = await holdBankResponse(
			page,
			API_BANK_TRANSACTIONS_OF_MONTH,
			[MOCK_SALARY_PAYMENT],
		)
		await homeBankPage.retryMonth.click()
		await expect(homeBankPage.retryMonth).toBeDisabled()
		reload.release()
		await expect(homeBankPage.transaction(MOCK_WEEKLY_SHOP.id)).toHaveCount(0)
		await expect(homeBankPage.monthError).toHaveCount(0)
	})
})
