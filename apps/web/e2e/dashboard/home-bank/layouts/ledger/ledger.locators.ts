import type { Locator, Page } from '@playwright/test'
import { LEDGER_TEST_IDS as T } from '@/features/home-bank/layouts/ledger/test-ids'
import { HomeBankPage } from '../../home-bank-page'

export class LedgerLocators extends HomeBankPage {
	readonly ledger: Locator
	readonly ledgerMonth: Locator
	readonly ledgerPreviousMonth: Locator
	readonly stats: Locator
	readonly noActivity: Locator
	readonly pills: Locator
	readonly list: Locator
	readonly count: Locator
	readonly search: Locator
	readonly empty: Locator
	readonly noMatch: Locator

	readonly composer: Locator
	readonly composerTitle: Locator
	readonly ledgerAmount: Locator
	readonly amountError: Locator
	readonly categoryError: Locator
	readonly newCategoryChip: Locator
	readonly newCategoryInput: Locator
	readonly today: Locator
	readonly yesterday: Locator
	readonly pickDay: Locator
	readonly ledgerNote: Locator
	readonly submit: Locator
	readonly cancel: Locator
	readonly deleteEditing: Locator

	readonly sheet: Locator
	readonly addIncome: Locator
	readonly addExpense: Locator

	readonly accountsCard: Locator
	readonly accountError: Locator
	readonly addAccount: Locator

	constructor(page: Page) {
		super(page)
		const id = (testId: string) => page.getByTestId(testId)
		this.ledger = id(T.root)
		this.ledgerMonth = id(T.month)
		this.ledgerPreviousMonth = id(T.previousMonth)
		this.stats = id(T.stats)
		this.noActivity = id(T.noActivity)
		this.pills = id(T.pills)
		this.list = id(T.transactions)
		this.count = id(T.count)
		this.search = id(T.search)
		this.empty = id(T.empty)
		this.noMatch = id(T.noMatch)

		this.composer = id(T.composer)
		this.composerTitle = id(T.composerTitle)
		this.ledgerAmount = id(T.amount)
		this.amountError = id(T.amountError)
		this.categoryError = id(T.categoryError)
		this.newCategoryChip = id(T.newCategory)
		this.newCategoryInput = id(T.newCategoryName)
		this.today = id(T.today)
		this.yesterday = id(T.yesterday)
		this.pickDay = id(T.pickDay)
		this.ledgerNote = id(T.note)
		this.submit = id(T.submit)
		this.cancel = id(T.cancel)
		this.deleteEditing = id(T.delete)

		this.sheet = id(T.sheet)
		this.addIncome = id(T.addIncome)
		this.addExpense = id(T.addExpense)

		this.accountsCard = id(T.accounts)
		this.accountError = id(T.accountError)
		this.addAccount = id(T.addAccount)
	}

	stat(currency: string) {
		return this.page.getByTestId(T.stat(currency))
	}

	statFigure(currency: string, figure: 'in' | 'out' | 'net') {
		const ids = { in: T.statIn, out: T.statOut, net: T.statNet }
		return this.stat(currency).getByTestId(ids[figure])
	}

	filter(kind: 'all' | 'expense' | 'income') {
		return this.page.getByTestId(T.filter(kind))
	}

	day(day: string) {
		return this.page.getByTestId(T.day(day))
	}

	dayLabel(day: string) {
		return this.day(day).getByTestId(T.dayLabel)
	}

	dayNet(day: string) {
		return this.day(day).getByTestId(T.dayNet)
	}

	/** Rows on screen, top to bottom. */
	get rows() {
		return this.list.locator('li[data-testid^="home-bank-ledger-row-"]')
	}

	row(id: string) {
		return this.page.getByTestId(T.row(id))
	}

	rowOpen(id: string) {
		return this.row(id).getByTestId(T.rowOpen)
	}

	rowAmount(id: string) {
		return this.row(id).getByTestId(T.rowAmount)
	}

	rowEdit(id: string) {
		return this.row(id).getByTestId(T.rowEdit)
	}

	rowDelete(id: string) {
		return this.row(id).getByTestId(T.rowDelete)
	}

	kind(kind: 'expense' | 'income') {
		return this.page.getByTestId(T.kind(kind))
	}

	categoryChip(id: string) {
		return this.page.getByTestId(T.category(id))
	}

	/** Category chip names in the order shown. */
	get categoryChips() {
		return this.composer.locator('[data-testid^="home-bank-ledger-category-"]')
	}

	accountChip(id: string) {
		return this.page.getByTestId(T.account(id))
	}

	pill(id: string) {
		return this.page.getByTestId(T.pill(id))
	}

	accountRow(id: string) {
		return this.page.getByTestId(T.accountRow(id))
	}

	ledgerAccountMenu(id: string) {
		return this.accountRow(id).getByTestId(T.accountMenu)
	}

	get ledgerAccountRename() {
		return this.page.getByTestId(T.accountRename)
	}

	get ledgerAccountDelete() {
		return this.page.getByTestId(T.accountDelete)
	}

	/** The toast with `text`, e.g. "Deleted Groceries". */
	toast(text: string | RegExp) {
		return this.page.locator('[data-sonner-toast]').filter({ hasText: text })
	}
}
