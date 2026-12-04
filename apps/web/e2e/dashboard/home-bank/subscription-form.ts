import type { Locator, Page } from '@playwright/test'
import { HOME_BANK_TEST_IDS } from '@/features/home-bank/test-ids'

const F = HOME_BANK_TEST_IDS.subscriptionForm
const M = HOME_BANK_TEST_IDS.subscriptionMenu

/** The add/edit/restart dialog and the "…" menu every layout shares. */
export class SubscriptionForm {
	readonly page: Page
	readonly dialog: Locator
	readonly name: Locator
	readonly amount: Locator
	readonly currency: Locator
	readonly account: Locator
	readonly every: Locator
	readonly unit: Locator
	readonly nextDueOn: Locator
	readonly submit: Locator
	readonly error: Locator

	constructor(page: Page) {
		this.page = page
		this.dialog = page.getByTestId(HOME_BANK_TEST_IDS.subscriptionDialog)
		this.name = this.dialog.getByTestId(F.name)
		this.amount = this.dialog.getByTestId(F.amount)
		this.currency = this.dialog.getByTestId(F.currency)
		this.account = this.dialog.getByTestId(F.account)
		this.every = this.dialog.getByTestId(F.every)
		this.unit = this.dialog.getByTestId(F.unit)
		this.nextDueOn = this.dialog.getByTestId(F.nextDueOn)
		this.submit = this.dialog.getByTestId(F.submit)
		this.error = this.dialog.getByTestId(F.error)
	}

	accountOption(id: string) {
		return this.page.getByTestId(F.accountOption(id))
	}

	/** Opens the date picker and picks `day` ("yyyy-MM-dd"), moving months as needed. */
	async pickDate(day: string) {
		await this.nextDueOn.click()
		const button = this.page.locator(`[data-day="${day}"]`)
		const next = this.page.getByRole('button', { name: 'Next month' })
		for (let i = 0; i < 24 && (await button.count()) === 0; i++)
			await next.click()
		await button.first().click()
	}

	unitOption(unit: string) {
		return this.page.getByTestId(F.unitOption(unit))
	}

	/** Opens the "…" menu inside `card` (or the given trigger) and picks an item. */
	async menu(
		card: Locator,
		item: 'edit' | 'cancel' | 'restart' | 'delete',
		trigger: Locator = card.getByTestId(M.trigger),
	) {
		await trigger.click()
		await this.page.getByTestId(M[item]).click()
	}
}
