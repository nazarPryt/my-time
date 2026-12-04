import type { Locator, Page } from '@playwright/test'
import { HOME_BANK_TEST_IDS as T } from '@/features/home-bank/test-ids'
import { DASHBOARD_TEST_IDS } from '@/shared/ui/test-ids'
import { BaseLocators } from '../base-locators'

const F = T.transactionForm
const A = T.accountForm

export class HomeBankLocators extends BaseLocators {
	readonly homeBank: Locator
	readonly dashboardHome: Locator
	readonly loading: Locator
	readonly error: Locator
	readonly retry: Locator
	readonly actionError: Locator
	readonly addTransactionButton: Locator

	readonly firstAccount: Locator
	readonly accountName: Locator
	readonly accountCurrency: Locator
	readonly accountOpeningBalance: Locator
	readonly accountSubmit: Locator
	readonly accountFormError: Locator
	readonly accountDialog: Locator
	readonly accounts: Locator
	readonly addAccountButton: Locator

	readonly summary: Locator
	readonly month: Locator
	readonly previousMonth: Locator
	readonly nextMonth: Locator
	readonly monthTotals: Locator
	readonly monthLoading: Locator
	readonly monthError: Locator
	readonly retryMonth: Locator

	readonly transactionsSection: Locator
	readonly transactions: Locator
	readonly transactionsEmpty: Locator

	readonly telegramBadge: Locator
	readonly telegram: Locator
	readonly telegramStatus: Locator
	readonly telegramPending: Locator
	readonly telegramOpenLink: Locator
	readonly telegramConnect: Locator
	readonly telegramDisconnect: Locator
	readonly telegramError: Locator

	readonly transactionDialog: Locator
	readonly expenseButton: Locator
	readonly incomeButton: Locator
	readonly amount: Locator
	readonly category: Locator
	readonly newCategoryButton: Locator
	readonly newCategoryName: Locator
	readonly newCategorySave: Locator
	readonly newCategoryError: Locator
	readonly transactionAccount: Locator
	readonly date: Locator
	readonly note: Locator
	readonly transactionSubmit: Locator
	readonly transactionFormError: Locator

	constructor(page: Page) {
		super(page)
		this.homeBank = page.getByTestId(T.page)
		this.dashboardHome = page.getByTestId(DASHBOARD_TEST_IDS.home)
		this.loading = page.getByTestId(T.loading)
		this.error = page.getByTestId(T.error)
		this.retry = page.getByTestId(T.retry)
		this.actionError = page.getByTestId(T.actionError)
		this.addTransactionButton = page.getByTestId(T.addTransaction)

		this.firstAccount = page.getByTestId(T.firstAccount)
		this.accountName = page.getByTestId(A.name)
		this.accountCurrency = page.getByTestId(A.currency)
		this.accountOpeningBalance = page.getByTestId(A.openingBalance)
		this.accountSubmit = page.getByTestId(A.submit)
		this.accountFormError = page.getByTestId(A.error)
		this.accountDialog = page.getByTestId(T.accountDialog)
		this.accounts = page.getByTestId(T.accounts)
		this.addAccountButton = page.getByTestId(T.addAccount)

		this.summary = page.getByTestId(T.summary)
		this.month = page.getByTestId(T.month)
		this.previousMonth = page.getByTestId(T.previousMonth)
		this.nextMonth = page.getByTestId(T.nextMonth)
		this.monthTotals = page.getByTestId(T.monthTotals)
		this.monthLoading = page.getByTestId(T.monthLoading)
		this.monthError = page.getByTestId(T.monthError)
		this.retryMonth = page.getByTestId(T.retryMonth)

		this.transactionsSection = page.getByTestId(T.transactionsSection)
		this.transactions = page.getByTestId(T.transactions)
		this.transactionsEmpty = page.getByTestId(T.transactionsEmpty)

		this.telegramBadge = page.getByTestId(T.telegramBadge)
		this.telegram = page.getByTestId(T.telegram)
		this.telegramStatus = page.getByTestId(T.telegramStatus)
		this.telegramPending = page.getByTestId(T.telegramPending)
		this.telegramOpenLink = page.getByTestId(T.telegramOpenLink)
		this.telegramConnect = page.getByTestId(T.telegramConnect)
		this.telegramDisconnect = page.getByTestId(T.telegramDisconnect)
		this.telegramError = page.getByTestId(T.telegramError)

		this.transactionDialog = page.getByTestId(T.transactionDialog)
		this.expenseButton = page.getByTestId(F.expense)
		this.incomeButton = page.getByTestId(F.income)
		this.amount = page.getByTestId(F.amount)
		this.category = page.getByTestId(F.category)
		this.newCategoryButton = page.getByTestId(F.newCategory)
		this.newCategoryName = page.getByTestId(F.newCategoryName)
		this.newCategorySave = page.getByTestId(F.newCategorySave)
		this.newCategoryError = page.getByTestId(F.newCategoryError)
		this.transactionAccount = page.getByTestId(F.account)
		this.date = page.getByTestId(F.date)
		this.note = page.getByTestId(F.note)
		this.transactionSubmit = page.getByTestId(F.submit)
		this.transactionFormError = page.getByTestId(F.error)
	}

	currencyOption(currency: string) {
		return this.page.getByTestId(A.currencyOption(currency))
	}

	account(id: string) {
		return this.page.getByTestId(T.account(id))
	}

	accountCardName(id: string) {
		return this.account(id).getByTestId(T.accountName)
	}

	accountBalance(id: string) {
		return this.account(id).getByTestId(T.accountBalance)
	}

	accountDefaultBadge(id: string) {
		return this.account(id).getByTestId(T.accountDefault)
	}

	accountMenu(id: string) {
		return this.account(id).getByTestId(T.accountMenu)
	}

	get accountRenameItem() {
		return this.page.getByTestId(T.accountRename)
	}

	get accountDeleteItem() {
		return this.page.getByTestId(T.accountDelete)
	}

	totals(currency: string) {
		return this.page.getByTestId(T.totals(currency))
	}

	totalIncome(currency: string) {
		return this.totals(currency).getByTestId(T.totalIncome)
	}

	totalExpense(currency: string) {
		return this.totals(currency).getByTestId(T.totalExpense)
	}

	totalNet(currency: string) {
		return this.totals(currency).getByTestId(T.totalNet)
	}

	transaction(id: string) {
		return this.page.getByTestId(T.transaction(id))
	}

	transactionAmount(id: string) {
		return this.transaction(id).getByTestId(T.transactionAmount)
	}

	transactionEdit(id: string) {
		return this.transaction(id).getByTestId(T.transactionEdit)
	}

	transactionDelete(id: string) {
		return this.transaction(id).getByTestId(T.transactionDelete)
	}

	categoryOption(id: string) {
		return this.page.getByTestId(F.categoryOption(id))
	}

	accountOption(id: string) {
		return this.page.getByTestId(F.accountOption(id))
	}
}
