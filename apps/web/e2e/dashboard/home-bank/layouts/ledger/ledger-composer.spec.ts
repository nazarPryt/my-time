import { pickDay } from '../../../../support/date-picker'
import {
	API_BANK_CATEGORIES,
	MOCK_CARD,
	MOCK_CASH,
	MOCK_GROCERIES,
	MOCK_RESTAURANTS,
	MOCK_SALARY,
	mockBankResponse,
} from '../../home-bank.mocks'
import { expect, test } from './ledger.fixtures'
import { LEDGER_BONUS, LEDGER_DINNER, openLedgerMocks } from './ledger.mocks'

test.use({ locale: 'en-US' })

const isMethod = (method: string) => (request: { method: () => string }) =>
	request.method() === method

test.describe('Quick Ledger: adding', () => {
	test('N, an amount, chips and Enter add an entry; kind, account and day stay', async ({
		page,
		ledgerPage,
	}) => {
		const bank = await openLedgerMocks(page)
		await ledgerPage.open()

		await expect(ledgerPage.composerTitle).toHaveText('New expense')
		await expect(ledgerPage.accountChip(MOCK_CARD.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(ledgerPage.today).toHaveAttribute('aria-pressed', 'true')

		await page.keyboard.press('n')
		await expect(ledgerPage.ledgerAmount).toBeFocused()
		await expect(ledgerPage.ledgerAmount).toHaveValue('')
		await page.keyboard.type('12,5')
		await ledgerPage.categoryChip(MOCK_GROCERIES.id).click()
		// Each chip sends the cursor back to the amount, so Enter saves.
		await expect(ledgerPage.ledgerAmount).toBeFocused()
		await ledgerPage.accountChip(MOCK_CASH.id).click()
		await ledgerPage.yesterday.click()
		await ledgerPage.ledgerNote.fill(' corner shop ')

		const request = page.waitForRequest(isMethod('POST'))
		await ledgerPage.ledgerNote.press('Enter')
		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CASH.id,
			occurredOn: '2026-11-25',
			note: 'corner shop',
		})

		const saved = bank.rows.at(-1)
		if (!saved) throw new Error('nothing saved')
		await expect(ledgerPage.row(saved.id)).toBeVisible()
		await expect(ledgerPage.row(saved.id)).toHaveAttribute('data-flash', 'true')
		await expect(ledgerPage.row(saved.id)).not.toHaveAttribute('data-flash')

		await expect(ledgerPage.ledgerAmount).toHaveValue('')
		await expect(ledgerPage.ledgerAmount).toBeFocused()
		await expect(ledgerPage.ledgerNote).toHaveValue('')
		await expect(ledgerPage.categoryChip(MOCK_GROCERIES.id)).toHaveAttribute(
			'aria-pressed',
			'false',
		)
		await expect(ledgerPage.kind('expense')).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(ledgerPage.accountChip(MOCK_CASH.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(ledgerPage.yesterday).toHaveAttribute('aria-pressed', 'true')
		await expect(ledgerPage.toast('Added Groceries -€12.50')).toBeVisible()
	})

	test('N does nothing while typing in another field', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.search.click()
		await page.keyboard.type('nn')
		await expect(ledgerPage.search).toHaveValue('nn')
		await expect(ledgerPage.ledgerAmount).not.toBeFocused()
	})

	test('a picked day and income are sent as chosen', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.kind('income').click()
		await expect(ledgerPage.composerTitle).toHaveText('New income')
		await expect(ledgerPage.categoryChips).toHaveText(['Salary', 'Bonus'])
		await ledgerPage.ledgerAmount.fill('600')
		await ledgerPage.categoryChip(LEDGER_BONUS.id).click()
		await pickDay(page, ledgerPage.pickDay, '2026-11-03')
		await expect(ledgerPage.pickDay).toContainText('Tue, 3 Nov')

		const request = page.waitForRequest(isMethod('POST'))
		await ledgerPage.submit.click()
		expect((await request).postDataJSON()).toMatchObject({
			kind: 'income',
			amountMinor: 60_000,
			categoryId: LEDGER_BONUS.id,
			occurredOn: '2026-11-03',
			note: null,
		})
		// Income stays chosen for the next entry.
		await expect(ledgerPage.composerTitle).toHaveText('New income')
	})

	test('shows the most used categories first', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await expect(ledgerPage.categoryChips).toHaveText([
			'Groceries',
			'Restaurants',
			'Transport',
		])
		expect(MOCK_SALARY.kind).toBe('income')
	})

	test('sends nothing without an amount and a category', async ({
		page,
		ledgerPage,
	}) => {
		const bank = await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.ledgerAmount.fill('0')
		await ledgerPage.ledgerAmount.press('Enter')
		await expect(ledgerPage.amountError).toHaveText(
			'Enter an amount above 0, like 12.50',
		)
		await expect(ledgerPage.categoryError).toHaveText('Pick a category')
		await ledgerPage.categoryChip(MOCK_RESTAURANTS.id).click()
		await expect(ledgerPage.categoryError).toHaveCount(0)
		expect(bank.writes).toHaveLength(0)
	})

	test('"+ New" adds a category and picks it', async ({ page, ledgerPage }) => {
		const pets = {
			id: 'c4444444-4444-4444-8444-444444444444',
			name: 'Pets',
			kind: 'expense' as const,
		}
		await openLedgerMocks(page)
		await mockBankResponse(page, API_BANK_CATEGORIES, pets, {
			method: 'POST',
			status: 201,
		})
		await ledgerPage.open()

		await ledgerPage.newCategoryChip.click()
		const request = page.waitForRequest(isMethod('POST'))
		await ledgerPage.newCategoryInput.fill('Pets')
		await ledgerPage.newCategoryInput.press('Enter')
		expect((await request).postDataJSON()).toEqual({
			name: 'Pets',
			kind: 'expense',
		})
		await expect(ledgerPage.categoryChip(pets.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(ledgerPage.newCategoryChip).toBeVisible()
	})
})

test.describe('Quick Ledger: editing', () => {
	test('a clicked row loads into the composer and saves with PATCH', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.rowOpen(LEDGER_DINNER.id).click()
		await expect(ledgerPage.composerTitle).toHaveText('Edit transaction')
		await expect(ledgerPage.row(LEDGER_DINNER.id)).toHaveAttribute(
			'data-editing',
			'true',
		)
		await expect(ledgerPage.ledgerAmount).toHaveValue('62.00')
		await expect(ledgerPage.ledgerAmount).toBeFocused()
		await expect(ledgerPage.ledgerNote).toHaveValue('dinner with Marta')
		await expect(ledgerPage.categoryChip(MOCK_RESTAURANTS.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(ledgerPage.pickDay).toContainText('Tue, 24 Nov')

		await ledgerPage.ledgerAmount.fill('70')
		const request = page.waitForRequest(isMethod('PATCH'))
		await ledgerPage.submit.click()
		const patch = await request
		expect(patch.url()).toContain(LEDGER_DINNER.id)
		expect(patch.postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 7_000,
			categoryId: MOCK_RESTAURANTS.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-24',
			note: 'dinner with Marta',
		})

		await expect(ledgerPage.rowAmount(LEDGER_DINNER.id)).toHaveText('-€70.00')
		await expect(ledgerPage.composerTitle).toHaveText('New expense')
		await expect(ledgerPage.ledgerAmount).toHaveValue('')
	})

	test('Cancel leaves the transaction as it was', async ({
		page,
		ledgerPage,
	}) => {
		const bank = await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.row(LEDGER_DINNER.id).hover()
		await ledgerPage.rowEdit(LEDGER_DINNER.id).click()
		await ledgerPage.ledgerAmount.fill('1')
		await ledgerPage.cancel.click()

		await expect(ledgerPage.composerTitle).toHaveText('New expense')
		await expect(ledgerPage.ledgerAmount).toHaveValue('')
		await expect(ledgerPage.row(LEDGER_DINNER.id)).not.toHaveAttribute(
			'data-editing',
		)
		expect(bank.writes).toHaveLength(0)
	})
})

test.describe('Quick Ledger: deleting', () => {
	test('deletes at once and Undo brings the entry back', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.row(LEDGER_DINNER.id).hover()
		const deleted = page.waitForRequest(isMethod('DELETE'))
		await ledgerPage.rowDelete(LEDGER_DINNER.id).click()
		expect((await deleted).url()).toContain(LEDGER_DINNER.id)
		await expect(ledgerPage.row(LEDGER_DINNER.id)).toHaveCount(0)
		await expect(ledgerPage.confirmDialog).toHaveCount(0)

		const toast = ledgerPage.toast('Deleted Restaurants -€62.00')
		await expect(toast).toBeVisible()
		const restored = page.waitForRequest(isMethod('POST'))
		await toast.getByRole('button', { name: 'Undo' }).click()
		expect((await restored).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 6_200,
			categoryId: MOCK_RESTAURANTS.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-24',
			note: 'dinner with Marta',
		})
		await expect(ledgerPage.day('2026-11-24')).toContainText(
			'dinner with Marta',
		)
	})

	test('Delete in the composer removes the transaction being edited', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.rowOpen(LEDGER_DINNER.id).click()
		const deleted = page.waitForRequest(isMethod('DELETE'))
		await ledgerPage.deleteEditing.click()
		expect((await deleted).url()).toContain(LEDGER_DINNER.id)
		await expect(ledgerPage.row(LEDGER_DINNER.id)).toHaveCount(0)
		await expect(ledgerPage.composerTitle).toHaveText('New expense')
	})
})
