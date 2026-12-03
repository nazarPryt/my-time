import type { Locator, Page } from '@playwright/test'
import { INSIGHTS_TEST_IDS as I } from '@/features/home-bank/layouts/insights/test-ids'
import { HOME_BANK_TEST_IDS as T } from '@/features/home-bank/test-ids'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { MOCK_NOW } from '../../home-bank.mocks'
import { HOME_BANK_PATH } from '../../home-bank-page'

/** Home Bank in the Month Insights layout. */
export class InsightsPage {
	readonly page: Page
	readonly root: Locator
	readonly addButton: Locator
	readonly fab: Locator
	readonly hero: Locator
	readonly month: Locator
	readonly previousMonth: Locator
	readonly net: Locator
	readonly netLabel: Locator
	readonly flow: Locator
	readonly categories: Locator
	readonly chart: Locator
	readonly chartTooltip: Locator
	readonly transactions: Locator
	readonly transactionsCount: Locator
	readonly noMatch: Locator
	readonly balance: Locator
	readonly balanceTotal: Locator

	readonly dialog: Locator
	readonly incomeButton: Locator
	readonly amount: Locator
	readonly note: Locator
	readonly yesterday: Locator
	readonly pickDay: Locator
	readonly date: Locator
	readonly submit: Locator
	readonly deleteButton: Locator

	constructor(page: Page) {
		this.page = page
		this.root = page.getByTestId(I.root)
		this.addButton = page.getByTestId(I.add)
		this.fab = page.getByTestId(I.fab)
		this.hero = page.getByTestId(I.hero)
		this.month = page.getByTestId(I.month)
		this.previousMonth = page.getByTestId(I.previousMonth)
		this.net = page.getByTestId(I.net)
		this.netLabel = page.getByTestId(I.netLabel)
		this.flow = page.getByTestId(I.flow)
		this.categories = page.getByTestId(I.categories)
		this.chart = page.getByTestId(I.chart)
		this.chartTooltip = page.getByTestId(I.chartTooltip)
		this.transactions = page.getByTestId(I.transactions)
		this.transactionsCount = page.getByTestId(I.transactionsCount)
		this.noMatch = page.getByTestId(I.transactionsNoMatch)
		this.balance = page.getByTestId(I.balance)
		this.balanceTotal = page.getByTestId(I.balanceTotal)

		this.dialog = page.getByTestId(I.dialog)
		this.incomeButton = page.getByTestId(T.transactionForm.income)
		this.amount = page.getByTestId(I.form.amount)
		this.note = page.getByTestId(I.form.note)
		this.yesterday = page.getByTestId(I.form.yesterday)
		this.pickDay = page.getByTestId(I.form.pickDay)
		this.date = page.getByTestId(I.form.date)
		this.submit = page.getByTestId(I.form.submit)
		this.deleteButton = page.getByTestId(I.form.delete)
	}

	/** Opens Home Bank in this layout on the fixed "today" (MOCK_NOW). */
	async goto() {
		await mockHomeBankLayout(this.page, 'insights')
		await this.page.clock.setFixedTime(MOCK_NOW)
		await this.page.goto(HOME_BANK_PATH)
		await this.root.waitFor()
	}

	kpi(name: keyof typeof I.kpi) {
		const tile = this.page.getByTestId(I.kpi[name])
		return {
			value: tile.getByTestId(I.kpi.value),
			detail: tile.getByTestId(I.kpi.detail),
		}
	}

	category(key: string) {
		return this.page.getByTestId(I.category(key))
	}

	chartDay(day: string) {
		return this.page.getByTestId(I.chartDay(day))
	}

	filterChip(kind: 'category' | 'day') {
		return this.page.getByTestId(I.filterChip(kind))
	}

	clearFilter(kind: 'category' | 'day') {
		return this.filterChip(kind).getByTestId(I.clearFilter)
	}

	transaction(id: string) {
		return this.page.getByTestId(I.transaction(id))
	}

	/** Ids of the rows the list shows, top to bottom. */
	async listedIds() {
		const ids = await this.transactions
			.locator('li[data-testid^="home-bank-insights-transaction-"]')
			.evaluateAll((rows) => rows.map((row) => row.getAttribute('data-testid')))
		return ids.map((id) => id?.replace('home-bank-insights-transaction-', ''))
	}

	categoryChip(id: string) {
		return this.page.getByTestId(I.form.category(id))
	}

	get undo() {
		return this.page.getByRole('button', { name: 'Undo' })
	}
}
