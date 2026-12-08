import type { LinkProps } from '@tanstack/react-router'
import { LoginPage } from '../../auth/login/login-page'
import { pickDay } from '../../support/date-picker'
import { HomeBankLocators } from './home-bank.locators'
import { MOCK_NOW } from './home-bank.mocks'

export const HOME_BANK_PATH: LinkProps['to'] = '/dashboard/home-bank'

type TransactionFields = {
	kind?: 'expense' | 'income'
	amount?: string
	categoryId?: string
	accountId?: string
	date?: string
	note?: string
}

export class HomeBankPage extends HomeBankLocators {
	/** Opens the page on the fixed "today" (MOCK_NOW). */
	async goto() {
		await this.page.clock.setFixedTime(MOCK_NOW)
		await this.page.goto(HOME_BANK_PATH)
	}

	async fillAccountForm({
		name,
		currency,
		openingBalance,
	}: {
		name: string
		currency?: string
		openingBalance?: string
	}) {
		await this.accountName.fill(name)
		if (currency) {
			await this.accountCurrency.click()
			await this.currencyOption(currency).click()
		}
		if (openingBalance !== undefined)
			await this.accountOpeningBalance.fill(openingBalance)
		await this.accountSubmit.click()
	}

	/** Signs out from the shell, then signs in as another account. */
	async switchAccount(email: string, password: string) {
		await this.signOutButton.click()
		await this.confirmDialogConfirmBtn.click()
		const login = new LoginPage(this.page)
		await login.loginForm.waitFor({ state: 'visible' })
		await login.fill(email, password)
		await login.submit()
	}

	async renameAccount(id: string, name: string) {
		await this.accountMenu(id).click()
		await this.accountRenameItem.click()
		await this.accountName.fill(name)
		await this.accountSubmit.click()
	}

	async deleteAccount(id: string) {
		await this.accountMenu(id).click()
		await this.accountDeleteItem.click()
		await this.confirmDialogConfirmBtn.click()
	}

	async chooseCategory(id: string) {
		await this.category.click()
		await this.categoryOption(id).click()
	}

	async fillTransactionForm(fields: TransactionFields) {
		if (fields.kind === 'income') await this.incomeButton.click()
		if (fields.kind === 'expense') await this.expenseButton.click()
		if (fields.amount !== undefined) await this.amount.fill(fields.amount)
		if (fields.categoryId) await this.chooseCategory(fields.categoryId)
		if (fields.accountId) {
			await this.transactionAccount.click()
			await this.accountOption(fields.accountId).click()
		}
		if (fields.date) await pickDay(this.page, this.date, fields.date)
		if (fields.note !== undefined) await this.note.fill(fields.note)
	}

	async addTransaction(fields: TransactionFields) {
		await this.addTransactionButton.click()
		await this.fillTransactionForm(fields)
		await this.transactionSubmit.click()
	}

	async deleteTransaction(id: string) {
		await this.transactionDelete(id).click()
		await this.confirmDialogConfirmBtn.click()
	}
}
