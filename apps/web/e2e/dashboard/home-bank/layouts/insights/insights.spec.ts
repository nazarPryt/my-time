import type { BankTransaction } from '@my-time/contracts'
import { pickDay } from '../../../../support/date-picker'
import { expect, test } from '../../home-bank.fixtures'
import {
	API_BANK_SUMMARY,
	API_BANK_TRANSACTION_BY_ID,
	API_BANK_TRANSACTIONS,
	API_BANK_TRANSACTIONS_OF_MONTH,
	enableHomeBank,
	MOCK_CARD,
	MOCK_GROCERIES,
	MOCK_MONTH,
	MOCK_RESTAURANTS,
	MOCK_SALARY_PAYMENT,
	MOCK_WEEKLY_SHOP,
	mockBankResponse,
	mockHomeBank,
} from '../../home-bank.mocks'
import { InsightsPage } from './insights-page'

test.use({ locale: 'en-US' })

const DINNER: BankTransaction = {
	id: 'b3333333-3333-4333-8333-333333333333',
	accountId: MOCK_CARD.id,
	categoryId: MOCK_RESTAURANTS.id,
	kind: 'expense',
	amountMinor: 6_200,
	occurredOn: '2026-11-21',
	note: 'dinner',
	source: 'web',
	subscriptionId: null,
	createdAt: '2026-11-21T20:00:00.000Z',
}
const NOVEMBER = [MOCK_SALARY_PAYMENT, MOCK_WEEKLY_SHOP, DINNER]

const isWrite = (method: string) => (r: { method: () => string }) =>
	r.method() === method

let insights: InsightsPage

test.beforeEach(async ({ page }) => {
	await enableHomeBank(page)
	// November: €2,100 in, €12.50 + €62.00 out. October spent €149.00.
	await mockHomeBank(page, {
		transactions: NOVEMBER,
		summary: {
			month: MOCK_MONTH,
			totals: [
				{
					currency: 'EUR',
					incomeMinor: 210_000,
					expenseMinor: 7_450,
					netMinor: 202_550,
				},
			],
		},
	})
	await mockBankResponse(page, API_BANK_TRANSACTIONS_OF_MONTH, [], {
		month: '2026-10',
	})
	await mockBankResponse(
		page,
		API_BANK_SUMMARY,
		{
			month: '2026-10',
			totals: [
				{
					currency: 'EUR',
					incomeMinor: 0,
					expenseMinor: 14_900,
					netMinor: -14_900,
				},
			],
		},
		{ month: '2026-10' },
	)
	insights = new InsightsPage(page)
})

test.describe('Month Insights: the month at a glance', () => {
	test('shows what is left over and the four figures', async () => {
		await insights.goto()

		await expect(insights.month).toHaveText('November 2026')
		await expect(insights.netLabel).toHaveText('Left over this month')
		await expect(insights.net).toHaveText('+€2,025.50')
		await expect(insights.flow).toContainText('Spent €74.50 · 4% of income')
		await expect(insights.flow).toContainText('Came in €2,100.00')

		await expect(insights.kpi('spent').value).toHaveText('€74.50')
		await expect(insights.kpi('spent').detail).toHaveText('-50% vs October')
		await expect(insights.kpi('income').value).toHaveText('€2,100.00')
		await expect(insights.kpi('income').detail).toHaveText('1 payment')
		// €74.50 over the 26 days so far.
		await expect(insights.kpi('perDay').value).toHaveText('€2.87')
		await expect(insights.kpi('perDay').detail).toHaveText(
			'average over 26 days',
		)
		await expect(insights.kpi('biggest').value).toHaveText('Restaurants')
		await expect(insights.kpi('biggest').detail).toHaveText(
			'€62.00 · 83% of spending',
		)
	})

	test('lists each category with its share of spending', async () => {
		await insights.goto()

		const restaurants = insights.category(MOCK_RESTAURANTS.id)
		const groceries = insights.category(MOCK_GROCERIES.id)
		await expect(restaurants).toContainText('€62.00')
		await expect(restaurants).toContainText('83%')
		await expect(groceries).toContainText('€12.50')
		await expect(groceries).toContainText('17%')
	})

	test('shows the daily average and a day’s numbers on hover', async () => {
		await insights.goto()

		await expect(insights.chart).toContainText('€3 / day')
		await insights.chartDay('2026-11-21').hover()
		await expect(insights.chartTooltip).toContainText('Sat, 21 Nov')
		await expect(insights.chartTooltip).toContainText('€62.00')
	})

	test('compares a past month over all its days', async ({ page }) => {
		await insights.goto()
		await mockBankResponse(page, API_BANK_TRANSACTIONS_OF_MONTH, [], {
			month: '2026-09',
		})
		await insights.previousMonth.click()

		await expect(insights.month).toHaveText('October 2026')
		await expect(insights.netLabel).toHaveText('Overspent in October 2026')
		await expect(insights.kpi('perDay').detail).toHaveText(
			'average over 31 days',
		)
	})
})

test.describe('Month Insights: filtering the list', () => {
	test('a category keeps only its transactions until chosen again', async () => {
		await insights.goto()
		await expect(insights.transactionsCount).toHaveText('3 in November')

		await insights.category(MOCK_RESTAURANTS.id).click()
		await expect(insights.category(MOCK_RESTAURANTS.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(insights.filterChip('category')).toHaveText('Restaurants')
		expect(await insights.listedIds()).toEqual([DINNER.id])

		await insights.category(MOCK_RESTAURANTS.id).click()
		await expect(insights.filterChip('category')).toHaveCount(0)
		expect(await insights.listedIds()).toHaveLength(3)
	})

	test('a day from the chart keeps only that day; its chip clears it', async () => {
		await insights.goto()

		await insights.chartDay('2026-11-24').click()
		await expect(insights.filterChip('day')).toHaveText('Tue, 24 Nov')
		expect(await insights.listedIds()).toEqual([MOCK_WEEKLY_SHOP.id])

		await insights.clearFilter('day').click()
		await expect(insights.filterChip('day')).toHaveCount(0)
		expect(await insights.listedIds()).toHaveLength(3)
	})

	test('category and day together can leave nothing, and clear in one go', async () => {
		await insights.goto()

		await insights.category(MOCK_GROCERIES.id).click()
		await insights.chartDay('2026-11-21').click()
		await expect(insights.noMatch).toBeVisible()

		await insights.noMatch.getByRole('button').click()
		await expect(insights.filterChip('category')).toHaveCount(0)
		await expect(insights.filterChip('day')).toHaveCount(0)
		expect(await insights.listedIds()).toHaveLength(3)
	})
})

test.describe('Month Insights: adding, editing and deleting', () => {
	test('adds an expense from the chips, dated yesterday', async ({ page }) => {
		await mockBankResponse(page, API_BANK_TRANSACTIONS, DINNER, {
			method: 'POST',
			status: 201,
		})
		await insights.goto()
		await insights.addButton.click()
		await expect(insights.dialog).toContainText('Add transaction')

		await insights.amount.fill('8,40')
		await insights.categoryChip(MOCK_GROCERIES.id).click()
		await insights.yesterday.click()
		await insights.note.fill('bakery')
		await expect(insights.submit).toHaveText('Add expense')
		const request = page.waitForRequest(isWrite('POST'))
		await insights.submit.click()

		expect((await request).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 840,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-25',
			note: 'bakery',
		})
		await expect(insights.dialog).toHaveCount(0)
	})

	test('asks for an amount and a category before saving', async ({ page }) => {
		let writes = 0
		page.on('request', (r) => {
			if (r.method() === 'POST') writes++
		})
		await insights.goto()
		await insights.addButton.click()
		await insights.submit.click()

		await expect(insights.dialog).toContainText('Enter an amount above 0')
		await expect(insights.dialog).toContainText('Choose a category')
		expect(writes).toBe(0)
	})

	test('opens a row filled in and saves the change on another day', async ({
		page,
	}) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, MOCK_WEEKLY_SHOP, {
			method: 'PATCH',
		})
		await insights.goto()
		await insights.transaction(MOCK_WEEKLY_SHOP.id).click()

		await expect(insights.dialog).toContainText('Edit transaction')
		await expect(insights.amount).toHaveValue('12.50')
		await expect(insights.note).toHaveValue('weekly shop')
		await expect(insights.categoryChip(MOCK_GROCERIES.id)).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(insights.pickDay).toHaveAttribute('aria-pressed', 'true')
		await expect(insights.pickDay).toHaveAttribute('data-value', '2026-11-24')

		await insights.amount.fill('14')
		await pickDay(page, insights.pickDay, '2026-11-20')
		const request = page.waitForRequest(isWrite('PATCH'))
		await insights.submit.click()

		const sent = await request
		expect(sent.url()).toContain(MOCK_WEEKLY_SHOP.id)
		expect(sent.postDataJSON()).toMatchObject({
			amountMinor: 1_400,
			occurredOn: '2026-11-20',
			categoryId: MOCK_GROCERIES.id,
		})
		await expect(insights.dialog).toHaveCount(0)
	})

	test('deletes at once and Undo adds it back', async ({ page }) => {
		await mockBankResponse(page, API_BANK_TRANSACTION_BY_ID, undefined, {
			method: 'DELETE',
			status: 204,
		})
		await mockBankResponse(page, API_BANK_TRANSACTIONS, MOCK_WEEKLY_SHOP, {
			method: 'POST',
			status: 201,
		})
		await insights.goto()
		await insights.transaction(MOCK_WEEKLY_SHOP.id).click()

		const deleted = page.waitForRequest(isWrite('DELETE'))
		await insights.deleteButton.click()
		expect((await deleted).url()).toContain(MOCK_WEEKLY_SHOP.id)
		await expect(insights.dialog).toHaveCount(0)
		await expect(page.getByText('Deleted Groceries -€12.50')).toBeVisible()

		const restored = page.waitForRequest(isWrite('POST'))
		await insights.undo.click()
		expect((await restored).postDataJSON()).toEqual({
			kind: 'expense',
			amountMinor: 1_250,
			categoryId: MOCK_GROCERIES.id,
			accountId: MOCK_CARD.id,
			occurredOn: '2026-11-24',
			note: 'weekly shop',
		})
	})
})

test.describe('Month Insights: on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } })

	test('adds from a floating button and stacks the panels', async () => {
		await insights.goto()

		await expect(insights.addButton).toBeHidden()
		await insights.fab.click()
		await expect(insights.dialog).toContainText('Add transaction')
		await insights.page.keyboard.press('Escape')

		const tops = await Promise.all(
			[
				insights.hero,
				insights.categories,
				insights.chart,
				insights.transactions,
			].map(async (section) => (await section.boundingBox())?.y ?? 0),
		)
		expect(tops).toEqual([...tops].sort((a, b) => a - b))
	})
})
