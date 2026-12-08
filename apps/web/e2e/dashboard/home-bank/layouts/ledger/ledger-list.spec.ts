import { MOCK_MONTH } from '../../home-bank.mocks'
import { expect, test } from './ledger.fixtures'
import {
	LEDGER_BUS,
	LEDGER_DINNER,
	LEDGER_ESSELUNGA,
	LEDGER_PAYDAY,
	LEDGER_WEEKLY_SHOP,
	openLedgerMocks,
} from './ledger.mocks'

test.use({ locale: 'en-US' })

test.describe('Quick Ledger: the list', () => {
	test('shows the month totals of currencies that had money in or out', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await expect(ledgerPage.ledgerMonth).toHaveText('November 2026')
		await expect(ledgerPage.statFigure('EUR', 'in')).toHaveText('+€2,450.00')
		await expect(ledgerPage.statFigure('EUR', 'out')).toHaveText('-€148.10')
		await expect(ledgerPage.statFigure('EUR', 'net')).toHaveText('+€2,301.90')
		// The hryvnia account had nothing this month.
		await expect(ledgerPage.stat('UAH')).toHaveCount(0)
	})

	test('groups the rows by day with each day’s net', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await expect(ledgerPage.dayLabel('2026-11-26')).toHaveText(
			'TodayThu, 26 Nov',
		)
		await expect(ledgerPage.dayNet('2026-11-26')).toHaveText('-€40.90')
		await expect(ledgerPage.dayLabel('2026-11-25')).toHaveText(
			'YesterdayWed, 25 Nov',
		)
		await expect(ledgerPage.dayNet('2026-11-25')).toHaveText('+€2,450.00')
		await expect(ledgerPage.dayLabel('2026-11-24')).toHaveText('Tue, 24 Nov')
		await expect(ledgerPage.day('2026-11-26')).toContainText('Groceries')
		await expect(ledgerPage.day('2026-11-26')).toContainText('Esselunga')
		await expect(ledgerPage.rowAmount(LEDGER_BUS.id)).toHaveText('-€2.50')
		await expect(ledgerPage.count).toHaveText('5')
	})

	test('search matches the note, the category and the account', async ({
		page,
		ledgerPage,
	}) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.search.fill('marta')
		await expect(ledgerPage.rows).toHaveCount(1)
		await expect(ledgerPage.row(LEDGER_DINNER.id)).toBeVisible()

		await ledgerPage.search.fill('groceries')
		await expect(ledgerPage.rows).toHaveCount(2)
		await expect(ledgerPage.row(LEDGER_ESSELUNGA.id)).toBeVisible()
		await expect(ledgerPage.row(LEDGER_WEEKLY_SHOP.id)).toBeVisible()

		await ledgerPage.search.fill('cash')
		await expect(ledgerPage.rows).toHaveCount(1)
		await expect(ledgerPage.row(LEDGER_BUS.id)).toBeVisible()
		await expect(ledgerPage.count).toHaveText('1')

		await ledgerPage.search.fill('nothing like this')
		await expect(ledgerPage.noMatch).toBeVisible()
	})

	test('All / Out / In keeps one kind', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await ledgerPage.open()

		await ledgerPage.filter('income').click()
		await expect(ledgerPage.rows).toHaveCount(1)
		await expect(ledgerPage.row(LEDGER_PAYDAY.id)).toBeVisible()

		await ledgerPage.filter('expense').click()
		await expect(ledgerPage.rows).toHaveCount(4)
		await expect(ledgerPage.row(LEDGER_PAYDAY.id)).toHaveCount(0)

		await ledgerPage.filter('all').click()
		await expect(ledgerPage.rows).toHaveCount(5)
	})

	test('an empty month says so', async ({ page, ledgerPage }) => {
		await openLedgerMocks(page)
		await ledgerPage.open()
		expect(MOCK_MONTH).toBe('2026-11')

		await ledgerPage.ledgerPreviousMonth.click()
		await expect(ledgerPage.ledgerMonth).toHaveText('October 2026')
		await expect(ledgerPage.empty).toContainText(
			'Nothing recorded in October 2026 yet.',
		)
		await expect(ledgerPage.noActivity).toBeVisible()
	})
})
