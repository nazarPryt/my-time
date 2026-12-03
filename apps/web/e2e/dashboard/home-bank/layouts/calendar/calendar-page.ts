import type { Locator } from '@playwright/test'
import { CALENDAR_TEST_IDS as C } from '@/features/home-bank/layouts/calendar/test-ids'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { enableHomeBank } from '../../home-bank.mocks'
import { HomeBankPage } from '../../home-bank-page'

/** Home Bank in the Calendar layout. */
export class CalendarPage extends HomeBankPage {
	readonly root = this.page.getByTestId(C.root)
	readonly calendarMonth = this.page.getByTestId(C.month)
	readonly previousCalendarMonth = this.page.getByTestId(C.previousMonth)
	readonly nextCalendarMonth = this.page.getByTestId(C.nextMonth)
	readonly addToday = this.page.getByTestId(C.addToday)
	readonly income = this.page.getByTestId(C.income)
	readonly spent = this.page.getByTestId(C.spent)
	readonly net = this.page.getByTestId(C.net)
	readonly grid = this.page.getByTestId(C.grid)
	readonly emptyDays = this.page.getByTestId(C.emptyDays)

	readonly panel = this.page.getByTestId(C.panel)
	readonly panelTitle = this.page.getByTestId(C.panelTitle)
	readonly panelTotal = this.page.getByTestId(C.panelTotal)
	readonly previousDay = this.page.getByTestId(C.previousDay)
	readonly nextDay = this.page.getByTestId(C.nextDay)
	readonly entries = this.page.getByTestId(C.entries)
	readonly entriesEmpty = this.page.getByTestId(C.entriesEmpty)

	readonly formTitle = this.page.getByTestId(C.formTitle)
	readonly kindExpense = this.page.getByTestId(C.kindExpense)
	readonly kindIncome = this.page.getByTestId(C.kindIncome)
	readonly dayAmount = this.page.getByTestId(C.amount)
	readonly amountError = this.page.getByTestId(C.amountError)
	readonly categoryError = this.page.getByTestId(C.categoryError)
	readonly newCategoryChip = this.page.getByTestId(C.newCategory)
	readonly dayNote = this.page.getByTestId(C.note)
	readonly submit = this.page.getByTestId(C.submit)
	readonly cancel = this.page.getByTestId(C.cancel)
	readonly deleteEntry = this.page.getByTestId(C.delete)

	readonly calendarAccounts = this.page.getByTestId(C.accounts)

	/** Opens Home Bank with the Calendar layout chosen. */
	async open() {
		await enableHomeBank(this.page)
		await mockHomeBankLayout(this.page, 'calendar')
		await this.goto()
		await this.grid.waitFor({ state: 'visible' })
	}

	day(date: string): Locator {
		return this.page.getByTestId(C.day(date))
	}

	daySpent(date: string): Locator {
		return this.day(date).getByTestId(C.daySpent)
	}

	dayIncome(date: string): Locator {
		return this.day(date).getByTestId(C.dayIncome)
	}

	week(index: number): Locator {
		return this.page.getByTestId(C.week(index))
	}

	currency(currency: string): Locator {
		return this.page.getByTestId(C.currency(currency))
	}

	entry(id: string): Locator {
		return this.page.getByTestId(C.entry(id))
	}

	entryAmount(id: string): Locator {
		return this.entry(id).getByTestId(C.entryAmount)
	}

	categoryChip(id: string): Locator {
		return this.page.getByTestId(C.category(id))
	}

	accountChip(id: string): Locator {
		return this.page.getByTestId(C.account(id))
	}

	accountCard(id: string): Locator {
		return this.page.getByTestId(C.accountCard(id))
	}

	async renameCalendarAccount(id: string, name: string) {
		await this.accountCard(id).getByTestId(C.accountMenu).click()
		await this.page.getByTestId(C.accountRename).click()
		await this.accountName.fill(name)
		await this.accountSubmit.click()
	}
}
