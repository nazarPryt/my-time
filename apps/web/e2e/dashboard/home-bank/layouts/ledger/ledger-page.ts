import { LedgerLocators } from './ledger.locators'

export class LedgerPage extends LedgerLocators {
	async open() {
		await this.goto()
		await this.ledger.waitFor({ state: 'visible' })
	}

	/** Types an amount, picks a category and saves with Enter. */
	async quickAdd(amount: string, categoryId: string) {
		await this.ledgerAmount.fill(amount)
		await this.categoryChip(categoryId).click()
		await this.ledgerAmount.press('Enter')
	}
}
