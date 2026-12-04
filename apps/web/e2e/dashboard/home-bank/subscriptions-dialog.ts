import type { Locator, Page } from '@playwright/test'
import { HOME_BANK_TEST_IDS } from '@/features/home-bank/test-ids'

const T = HOME_BANK_TEST_IDS.subscriptions

/** The subscriptions button in the Home Bank header and the dialog it opens. */
export class SubscriptionsDialog {
	readonly page: Page
	readonly button: Locator
	readonly dialog: Locator
	readonly monthlyCost: Locator
	readonly add: Locator
	readonly empty: Locator
	readonly list: Locator
	readonly cancelled: Locator
	readonly cancelledToggle: Locator
	readonly actionError: Locator
	readonly error: Locator
	readonly retry: Locator
	readonly back: Locator
	readonly name: Locator
	readonly amount: Locator
	readonly currency: Locator
	readonly account: Locator
	readonly category: Locator
	readonly every: Locator
	readonly unit: Locator
	readonly nextDueOn: Locator
	readonly submit: Locator
	readonly formError: Locator

	constructor(page: Page) {
		this.page = page
		this.button = page.getByTestId(HOME_BANK_TEST_IDS.subscriptionsButton)
		this.dialog = page.getByTestId(HOME_BANK_TEST_IDS.subscriptionsDialog)
		this.monthlyCost = this.dialog.getByTestId(T.monthlyCost)
		this.add = this.dialog.getByTestId(T.add)
		this.empty = this.dialog.getByTestId(T.empty)
		this.list = this.dialog.getByTestId(T.list)
		this.cancelled = this.dialog.getByTestId(T.cancelled)
		this.cancelledToggle = this.dialog.getByTestId(T.cancelledToggle)
		this.actionError = this.dialog.getByTestId(T.actionError)
		this.error = this.dialog.getByTestId(T.error)
		this.retry = this.dialog.getByTestId(T.retry)
		this.back = this.dialog.getByTestId(T.back)
		this.name = this.dialog.getByTestId(T.form.name)
		this.amount = this.dialog.getByTestId(T.form.amount)
		this.currency = this.dialog.getByTestId(T.form.currency)
		this.account = this.dialog.getByTestId(T.form.account)
		this.category = this.dialog.getByTestId(T.form.category)
		this.every = this.dialog.getByTestId(T.form.every)
		this.unit = this.dialog.getByTestId(T.form.unit)
		this.nextDueOn = this.dialog.getByTestId(T.form.nextDueOn)
		this.submit = this.dialog.getByTestId(T.form.submit)
		this.formError = this.dialog.getByTestId(T.form.error)
	}

	row(id: string) {
		return this.dialog.getByTestId(T.row(id))
	}

	rowNames(container: Locator) {
		return container.getByTestId(T.rowName)
	}

	rowPart(
		id: string,
		part: 'rowAmount' | 'rowSchedule' | 'rowNextDue' | 'rowDueSoon',
	) {
		return this.row(id).getByTestId(T[part])
	}

	rowAction(id: string, action: 'edit' | 'cancel' | 'restart' | 'delete') {
		return this.row(id).getByTestId(T[action])
	}

	accountOption(id: string) {
		return this.page.getByTestId(T.form.accountOption(id))
	}

	unitOption(unit: string) {
		return this.page.getByTestId(T.form.unitOption(unit))
	}

	async open() {
		await this.button.click()
		await this.dialog.waitFor({ state: 'visible' })
	}
}
