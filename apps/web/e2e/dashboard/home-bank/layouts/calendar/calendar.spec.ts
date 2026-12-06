import type { BankAccount, BankTransaction } from '@my-time/contracts'
import {
	API_BANK_ACCOUNT_BY_ID,
	API_BANK_CATEGORIES,
	API_BANK_SUMMARY,
	API_BANK_TRANSACTION_BY_ID,
	API_BANK_TRANSACTIONS,
	API_BANK_TRANSACTIONS_OF_MONTH,
	emptySummary,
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
import { expect, test } from './calendar.fixtures'

test.use({ locale: 'en-US' })

const isWrite = (method: string) => (r: { method: () => string }) =>
	r.method() === method

async function mockEmptyMonth(
	page: Parameters<typeof mockBankResponse>[0],
	month: string,
) {
	await mockBankResponse(page, API_BANK_TRANSACTIONS_OF_MONTH, [], { month })
	await mockBankResponse(page, API_BANK_SUMMARY, emptySummary(month), {
		month,
	})
}

test.describe('Calendar: the month', () => {
	test('shows Monday-first weeks with spending, income and week totals', async ({
		calendarPage,
	}) => {
		await calendarPage.open()
		await expect(calendarPage.calendarMonth).toHaveText('November 2026')
		await expect(calendarPage.grid).toContainText('Mon')

		await expect(calendarPage.daySpent('2026-11-24')).toContainText('€12.50')
		await expect(calendarPage.dayIncome('2026-11-25')).toHaveText('+€2,100')
		// 23–29 November is the fifth row.
		await expect(calendarPage.week(4)).toHaveText('€13')
		await expect(calendarPage.week(0)).toHaveText('—')
		await expect(calendarPage.day(MOCK_TODAY)).toHaveAttribute(
			'aria-current',
			'date',
		)
		// The days before 1 November fill the first week but can't be picked.
		await expect(calendarPage.day('2026-10-31')).toHaveCount(0)

		await expect(calendarPage.income).toHaveText('+€2,100.00')
		await expect(calendarPage.spent).toHaveText('-€12.50')
		await expect(calendarPage.net).toHaveText('+€2,087.50')
	})

	test('counts the days up to today with nothing recorded', async ({
		page,
		calendarPage,
	}) => {
		await mockEmptyMonth(page, '2026-10')
		await mockEmptyMonth(page, '2026-12')
		await calendarPage.open()
		// 26 days so far, two of them with entries.
		await expect(calendarPage.emptyDays).toHaveText(
			'24 days with nothing recorded — pick one to fill it in',
		)

		await calendarPage.previousCalendarMonth.click()
		await expect(calendarPage.calendarMonth).toHaveText('October 2026')
		await expect(calendarPage.emptyDays).toContainText(
			'31 days with nothing recorded',
		)

		await calendarPage.nextCalendarMonth.click()
		await calendarPage.nextCalendarMonth.click()
		await expect(calendarPage.calendarMonth).toHaveText('December 2026')
		await expect(calendarPage.emptyDays).toHaveText(
			'This month hasn’t started yet.',
		)
	})

	test('switching month loads it and opens its first day', async ({
		page,
		calendarPage,
	}) => {
		await mockEmptyMonth(page, '2026-10')
		await calendarPage.open()

		const october = page.waitForRequest((r) =>
			r.url().includes('/home-bank/transactions?month=2026-10'),
		)
		await calendarPage.previousCalendarMonth.click()
		await october
		await expect(calendarPage.calendarMonth).toHaveText('October 2026')
		await expect(calendarPage.panelTitle).toContainText('Thursday 1 October')
		await expect(calendarPage.daySpent('2026-10-24')).toHaveCount(0)
		await expect(calendarPage.income).toHaveText('€0.00')

		await calendarPage.nextCalendarMonth.click()
		await expect(calendarPage.calendarMonth).toHaveText('November 2026')
		await expect(calendarPage.panelTitle).toContainText(
			'Today, Thursday 26 November',
		)
		await expect(calendarPage.daySpent('2026-11-24')).toContainText('€12.50')
	})

	test('with accounts in two currencies, tints by the one chosen', async ({
		page,
		calendarPage,
	}) => {
		const mono: BankAccount = {
			...MOCK_CASH,
			id: 'a3333333-3333-4333-8333-333333333333',
			name: 'Monobank',
			currency: 'UAH',
			isDefault: false,
		}
		const silpo: BankTransaction = {
			...MOCK_WEEKLY_SHOP,
			id: 'b4444444-4444-4444-8444-444444444444',
			accountId: mono.id,
			amountMinor: 32_000,
			occurredOn: '2026-11-19',
		}
		await mockHomeBank(page, {
			accounts: [MOCK_CARD, MOCK_CASH, mono],
			transactions: [MOCK_SALARY_PAYMENT, MOCK_WEEKLY_SHOP, silpo],
			summary: {
				month: '2026-11',
				totals: [
					{
						currency: 'EUR',
						incomeMinor: 210_000,
						expenseMinor: 1_250,
						netMinor: 208_750,
					},
					{
						currency: 'UAH',
						incomeMinor: 0,
						expenseMinor: 32_000,
						netMinor: -32_000,
					},
				],
			},
		})
		await calendarPage.open()
		await expect(calendarPage.currency('EUR')).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(calendarPage.week(3)).toHaveText('—')
		await expect(calendarPage.daySpent('2026-11-19')).toHaveText('₴320')

		await calendarPage.currency('UAH').click()
		await expect(calendarPage.week(3)).toHaveText('₴320')
		await expect(calendarPage.spent).toHaveText('-UAH 320.00')
		await expect(calendarPage.week(4)).toHaveText('—')
	})
})

test.describe('Calendar: the day panel', () => {
	test('shows today until a day is picked, then that day', async ({
		calendarPage,
	}) => {
		await calendarPage.open()
		await expect(calendarPage.panelTitle).toContainText(
			'Today, Thursday 26 November',
		)
		await expect(calendarPage.entriesEmpty).toHaveText(
			'Nothing recorded on this day.',
		)
		await expect(calendarPage.formTitle).toHaveText('Add to today')

		await calendarPage.day('2026-11-24').click()
		await expect(calendarPage.day('2026-11-24')).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(calendarPage.panelTitle).toContainText('Tuesday 24 November')
		await expect(calendarPage.panelTotal).toHaveText('-€12.50')
		await expect(calendarPage.entryAmount(MOCK_WEEKLY_SHOP.id)).toHaveText(
			'-€12.50',
		)
		await expect(calendarPage.entry(MOCK_WEEKLY_SHOP.id)).toContainText(
			'weekly shop · Main card',
		)
		await expect(calendarPage.formTitle).toHaveText('Add to Tue 24 Nov')

		await calendarPage.nextDay.click()
		await expect(calendarPage.panelTitle).toContainText('Yesterday')
		await expect(calendarPage.entry(MOCK_SALARY_PAYMENT.id)).toBeVisible()
		await calendarPage.nextDay.click()
		await calendarPage.nextDay.click()
		await expect(calendarPage.entriesEmpty).toHaveText(
			'This day hasn’t happened yet.',
		)
	})

	test('stepping back from the 1st opens the month before', async ({
		page,
		calendarPage,
	}) => {
		await mockEmptyMonth(page, '2026-10')
		await calendarPage.open()
		await calendarPage.day('2026-11-01').click()
		await calendarPage.previousDay.click()
		await expect(calendarPage.calendarMonth).toHaveText('October 2026')
		await expect(calendarPage.panelTitle).toContainText('Saturday 31 October')
		await expect(calendarPage.day('2026-10-31')).toHaveAttribute(
			'aria-pressed',
			'true',
		)
	})

	test('adds an entry on the picked day', async ({ page, calendarPage }) => {
		await mockBankResponse(
			page,
			API_BANK_TRANSACTIONS,
			{ ...MOCK_WEEKLY_SHOP, id: 'b3333333-3333-4333-8333-333333333333' },
			{ method: 'POST', status: 201 },
		)
		await calendarPage.open()
		await calendarPage.day('2026-11-10').click()
		await expect(calendarPage.formTitle).toHaveText('Add to Tue 10 Nov')

		await calendarPage.dayAmount.fill('7,5')
		await calendarPage.categoryChip(MOCK_RESTAURANTS.id).click()
		await calendarPage.accountChip(MOCK_CASH.id).click()
		await calendarPage.dayNote.fill(' lunch ')
		const request = page.waitForRequest(isWrite('POST'))
		await calendarPage.submit.click()

		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 750,
			categoryId: MOCK_RESTAURANTS.id,
			accountId: MOCK_CASH.id,
			occurredOn: '2026-11-10',
			note: 'lunch',
		})
		// Ready for the next one, on the same account.
		await expect(calendarPage.dayAmount).toHaveValue('')
		await expect(
			calendarPage.categoryChip(MOCK_RESTAURANTS.id),
		).toHaveAttribute('aria-pressed', 'false')
		await expect(calendarPage.accountChip(MOCK_CASH.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
	})

	test('"Add for today" picks today and puts the cursor in the amount', async ({
		calendarPage,
	}) => {
		await calendarPage.open()
		await calendarPage.day('2026-11-03').click()
		await calendarPage.addToday.click()
		await expect(calendarPage.formTitle).toHaveText('Add to today')
		await expect(calendarPage.dayAmount).toBeFocused()
	})

	test('offers the income categories for income', async ({ calendarPage }) => {
		await calendarPage.open()
		await expect(calendarPage.categoryChip(MOCK_GROCERIES.id)).toBeVisible()
		await expect(calendarPage.categoryChip(MOCK_SALARY.id)).toHaveCount(0)
		await calendarPage.kindIncome.click()
		await expect(calendarPage.categoryChip(MOCK_SALARY.id)).toBeVisible()
		await expect(calendarPage.categoryChip(MOCK_GROCERIES.id)).toHaveCount(0)
		await expect(calendarPage.submit).toHaveText('Add income')
	})

	test('sends nothing until the amount and category are valid', async ({
		page,
		calendarPage,
	}) => {
		let writes = 0
		page.on('request', (r) => {
			if (r.method() === 'POST') writes++
		})
		await calendarPage.open()
		await calendarPage.submit.click()
		await expect(calendarPage.amountError).toContainText(
			'Enter an amount above 0',
		)
		await expect(calendarPage.categoryError).toHaveText('Choose a category')
		expect(writes).toBe(0)
	})

	test('makes a new category and picks it', async ({ page, calendarPage }) => {
		const pets = {
			id: 'c4444444-4444-4444-8444-444444444444',
			name: 'Pets',
			kind: 'expense' as const,
		}
		await mockBankResponse(page, API_BANK_CATEGORIES, pets, {
			method: 'POST',
			status: 201,
		})
		await calendarPage.open()
		await calendarPage.newCategoryChip.click()
		await calendarPage.newCategoryName.fill('Pets')
		await calendarPage.newCategorySave.click()
		await expect(calendarPage.categoryChip(pets.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
	})

	test('opens an entry for editing and saves the change', async ({
		page,
		calendarPage,
	}) => {
		const changed = { ...MOCK_WEEKLY_SHOP, amountMinor: 1_475 }
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, changed, {
			method: 'PATCH',
		})
		await calendarPage.open()
		await calendarPage.day('2026-11-24').click()
		await calendarPage.entry(MOCK_WEEKLY_SHOP.id).getByRole('button').click()

		await expect(calendarPage.formTitle).toHaveText('Edit transaction')
		await expect(calendarPage.dayAmount).toHaveValue('12.50')
		await expect(calendarPage.dayAmount).toBeFocused()
		await expect(calendarPage.categoryChip(MOCK_GROCERIES.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(calendarPage.dayNote).toHaveValue('weekly shop')

		await mockHomeBank(page, { transactions: [MOCK_SALARY_PAYMENT, changed] })
		const request = page.waitForRequest(isWrite('PATCH'))
		await calendarPage.dayAmount.fill('14.75')
		await calendarPage.submit.click()

		expect((await request).url()).toContain(MOCK_WEEKLY_SHOP.id)
		expect((await request).postDataJSON()).toMatchObject({
			amountMinor: 1_475,
			occurredOn: '2026-11-24',
		})
		await expect(calendarPage.entryAmount(MOCK_WEEKLY_SHOP.id)).toHaveText(
			'-€14.75',
		)
		await expect(calendarPage.formTitle).toHaveText('Add to Tue 24 Nov')
	})

	test('cancel leaves an entry as it was', async ({ calendarPage }) => {
		await calendarPage.open()
		await calendarPage.day('2026-11-24').click()
		await calendarPage.entry(MOCK_WEEKLY_SHOP.id).getByRole('button').click()
		await calendarPage.cancel.click()
		await expect(calendarPage.formTitle).toHaveText('Add to Tue 24 Nov')
		await expect(calendarPage.dayAmount).toHaveValue('')
	})

	test('keeping an entry in the delete confirmation sends nothing', async ({
		page,
		calendarPage,
	}) => {
		const deletes: string[] = []
		page.on('request', (request) => {
			if (isWrite('DELETE')(request)) deletes.push(request.url())
		})
		await calendarPage.open()
		await calendarPage.day('2026-11-24').click()
		await calendarPage.entry(MOCK_WEEKLY_SHOP.id).getByRole('button').click()

		await calendarPage.deleteEntry.click()
		await calendarPage.confirmDialogCancelBtn.click()

		await expect(calendarPage.confirmDialog).toBeHidden()
		await expect(calendarPage.entry(MOCK_WEEKLY_SHOP.id)).toBeVisible()
		expect(deletes).toHaveLength(0)
	})

	test('deletes an entry after confirming and brings it back with Undo', async ({
		page,
		calendarPage,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_WEEKLY_SHOP, {
			method: 'POST',
			status: 201,
		})
		await calendarPage.open()
		await calendarPage.day('2026-11-24').click()
		await calendarPage.entry(MOCK_WEEKLY_SHOP.id).getByRole('button').click()

		await mockHomeBank(page, { transactions: [MOCK_SALARY_PAYMENT] })
		const deleted = page.waitForRequest(isWrite('DELETE'))
		await calendarPage.deleteEntry.click()
		await expect(calendarPage.confirmDialog).toContainText(
			'Delete Groceries -€12.50?',
		)
		await calendarPage.confirmDialogConfirmBtn.click()
		expect((await deleted).url()).toContain(MOCK_WEEKLY_SHOP.id)
		await expect(calendarPage.entriesEmpty).toBeVisible()
		await expect(page.getByText('Deleted Groceries -€12.50')).toBeVisible()

		await mockHomeBank(page)
		const restored = page.waitForRequest(isWrite('POST'))
		await page.getByRole('button', { name: 'Undo' }).click()
		expect((await restored).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: MOCK_WEEKLY_SHOP.amountMinor,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-24',
			note: 'weekly shop',
		})
		await expect(calendarPage.entry(MOCK_WEEKLY_SHOP.id)).toBeVisible()
	})
})

test.describe('Calendar: accounts', () => {
	test('lists the balances and renames an account', async ({
		page,
		calendarPage,
	}) => {
		const renamed = { ...MOCK_CASH, name: 'Wallet' }
		await mockBankResponse(page, API_BANK_ACCOUNT_BY_ID, renamed, {
			method: 'PATCH',
		})
		await calendarPage.open()
		await expect(calendarPage.accountCard(MOCK_CARD.id)).toContainText(
			'€843.20',
		)
		await expect(calendarPage.accountCard(MOCK_CARD.id)).toContainText(
			'Default',
		)

		const request = page.waitForRequest(isWrite('PATCH'))
		await calendarPage.renameCalendarAccount(MOCK_CASH.id, 'Wallet')
		expect((await request).postDataJSON()).toEqual({ name: 'Wallet' })
		await expect(calendarPage.accountCard(MOCK_CASH.id)).toContainText('Wallet')
	})
})

test.describe('Calendar on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } })

	test('shows whole amounts and scrolls the picked day into view', async ({
		calendarPage,
	}) => {
		await calendarPage.open()
		await expect(calendarPage.daySpent('2026-11-24')).toHaveText(/^€13/)
		await expect(calendarPage.week(0)).toBeHidden()
		await expect(calendarPage.addToday).toBeHidden()
		await expect(calendarPage.panelTitle).toHaveText(/Today · Thu 26 Nov/)

		await calendarPage.day('2026-11-24').click()
		await expect(calendarPage.panelTitle).toBeInViewport()
		await expect(calendarPage.panelTitle).toContainText('Tue 24 Nov')
	})
})
