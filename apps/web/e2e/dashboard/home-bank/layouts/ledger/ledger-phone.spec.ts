import { MOCK_CARD, MOCK_GROCERIES } from '../../home-bank.mocks'
import { expect, test } from './ledger.fixtures'
import { LEDGER_DINNER, openLedgerMocks } from './ledger.mocks'

test.use({ locale: 'en-US', viewport: { width: 390, height: 844 } })

test.describe('Quick Ledger on a phone', () => {
	test('shows account pills and a bottom bar instead of the composer', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await expect(ledgerPage.pill(MOCK_CARD.id)).toContainText('€843.20')
		await expect(ledgerPage.composer).toHaveCount(0)
		await expect(ledgerPage.addExpense).toBeInViewport()
		await expect(ledgerPage.addIncome).toBeInViewport()
		await expect(ledgerPage.search).toBeHidden()
	})

	test('"Expense" opens the sheet; a save closes it and adds the row', async ({
		page,
		ledgerPage,
	}) => {
		const bank = await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.addExpense.click()
		await expect(ledgerPage.sheet).toBeVisible()
		await expect(ledgerPage.composerTitle).toHaveText('New expense')
		await expect(ledgerPage.ledgerAmount).toBeFocused()

		await ledgerPage.quickAdd('8.90', MOCK_GROCERIES.id)
		await expect(ledgerPage.sheet).toHaveCount(0)
		const saved = bank.rows.at(-1)
		if (!saved) throw new Error('nothing saved')
		await expect(ledgerPage.row(saved.id)).toBeVisible()
		expect(saved).toMatchObject({ amountMinor: 890, kind: 'expense' })
	})

	test('"Income" opens the sheet for income', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.addIncome.click()
		await expect(ledgerPage.composerTitle).toHaveText('New income')
		await expect(ledgerPage.categoryChips).toHaveText(['Salary', 'Bonus'])
	})

	test('a tapped row opens in the sheet and can be deleted there', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.rowOpen(LEDGER_DINNER.id).click()
		await expect(ledgerPage.sheet).toBeVisible()
		await expect(ledgerPage.composerTitle).toHaveText('Edit transaction')
		await expect(ledgerPage.ledgerAmount).toHaveValue('62.00')

		await ledgerPage.deleteEditing.click()
		await expect(ledgerPage.sheet).toHaveCount(0)
		await expect(ledgerPage.row(LEDGER_DINNER.id)).toHaveCount(0)
		await expect(ledgerPage.toast('Deleted Restaurants')).toBeVisible()
	})

	test('closing the sheet while editing drops the changes', async ({
		page,
		ledgerPage,
	}) => {
		const bank = await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.rowOpen(LEDGER_DINNER.id).click()
		await ledgerPage.ledgerAmount.fill('1')
		await page.keyboard.press('Escape')
		await expect(ledgerPage.sheet).toHaveCount(0)

		await ledgerPage.addExpense.click()
		await expect(ledgerPage.composerTitle).toHaveText('New expense')
		await expect(ledgerPage.ledgerAmount).toHaveValue('')
		expect(bank.writes).toHaveLength(0)
	})
})
