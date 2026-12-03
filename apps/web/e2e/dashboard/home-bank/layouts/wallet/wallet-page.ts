import type { Locator, Page } from '@playwright/test'
import type { AmountKey } from '@/features/home-bank/layouts/wallet/lib/amount-input'
import { WALLET_TEST_IDS as W } from '@/features/home-bank/layouts/wallet/test-ids'
import { HomeBankPage } from '../../home-bank-page'

/** Home Bank in the Wallet layout: the rail, the feed, the panel and the add drawer. */
export class WalletPage extends HomeBankPage {
	readonly root: Locator
	readonly allAccounts: Locator
	readonly addExpense: Locator
	readonly addIncome: Locator
	readonly feedTitle: Locator
	readonly feedFlow: Locator
	readonly feedEmpty: Locator
	readonly days: Locator
	readonly panel: Locator
	readonly panelTitle: Locator
	readonly panelBig: Locator
	readonly panelIn: Locator
	readonly panelOut: Locator
	readonly topCategories: Locator
	readonly rename: Locator
	readonly deleteAccountButton: Locator
	readonly deleteNote: Locator
	readonly deleteError: Locator
	readonly newAccount: Locator

	readonly drawer: Locator
	readonly drawerAmount: Locator
	readonly keypad: Locator
	readonly yesterday: Locator
	readonly drawerDate: Locator
	readonly drawerNote: Locator
	readonly problem: Locator
	readonly save: Locator
	readonly deleteTransactionButton: Locator
	readonly undo: Locator

	constructor(page: Page) {
		super(page)
		this.root = page.getByTestId(W.root)
		this.allAccounts = page.getByTestId(W.allAccounts)
		this.addExpense = page.getByTestId(W.addExpense)
		this.addIncome = page.getByTestId(W.addIncome)
		this.feedTitle = page.getByTestId(W.feedTitle)
		this.feedFlow = page.getByTestId(W.feedFlow)
		this.feedEmpty = page.getByTestId(W.feedEmpty)
		this.days = page.getByTestId(W.day)
		this.panel = page.getByTestId(W.panel)
		this.panelTitle = this.panel.getByTestId(W.panelTitle)
		this.panelBig = this.panel.getByTestId(W.panelBig)
		this.panelIn = this.panel.getByTestId(W.panelIn)
		this.panelOut = this.panel.getByTestId(W.panelOut)
		this.topCategories = this.panel.getByTestId(W.topCategory)
		this.rename = page.getByTestId(W.rename)
		this.deleteAccountButton = page.getByTestId(W.deleteAccount)
		this.deleteNote = page.getByTestId(W.deleteNote)
		this.deleteError = page.getByTestId(W.deleteError)
		this.newAccount = page.getByTestId(W.newAccount)

		this.drawer = page.getByTestId(W.drawer)
		this.drawerAmount = this.drawer.getByTestId(W.amount)
		this.keypad = this.drawer.getByTestId(W.keypad)
		this.yesterday = this.drawer.getByTestId(W.yesterday)
		this.drawerDate = this.drawer.getByTestId(W.date)
		this.drawerNote = this.drawer.getByTestId(W.note)
		this.problem = this.drawer.getByTestId(W.problem)
		this.save = this.drawer.getByTestId(W.save)
		this.deleteTransactionButton = this.drawer.getByTestId(W.deleteTransaction)
		this.undo = page.getByRole('button', { name: 'Undo' })
	}

	card(accountId: string) {
		return this.page.getByTestId(W.card(accountId))
	}

	cardBalance(accountId: string) {
		return this.card(accountId).getByTestId(W.cardBalance)
	}

	row(transactionId: string) {
		return this.page.getByTestId(W.row(transactionId))
	}

	rowTitle(transactionId: string) {
		return this.row(transactionId).getByTestId(W.rowTitle)
	}

	rowDetails(transactionId: string) {
		return this.row(transactionId).getByTestId(W.rowDetails)
	}

	monthChip(month: string) {
		return this.page.getByTestId(W.monthChip(month))
	}

	kind(kind: 'expense' | 'income') {
		return this.drawer.getByTestId(W.kind(kind))
	}

	key(key: AmountKey) {
		return this.drawer.getByTestId(W.key(key))
	}

	drawerAccount(accountId: string) {
		return this.drawer.getByTestId(W.account(accountId))
	}

	drawerCategory(categoryId: string) {
		return this.drawer.getByTestId(W.category(categoryId))
	}

	/** Taps the keypad, key by key: "12.5". */
	async tapAmount(amount: string) {
		for (const char of amount) await this.key(char as AmountKey).click()
	}
}
