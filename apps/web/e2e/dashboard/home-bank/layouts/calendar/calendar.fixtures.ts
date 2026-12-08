import { test as base } from '../../../../support/dashboard.fixtures'
import { mockHomeBankNavigation } from '../../home-bank.mocks'
import { CalendarPage } from './calendar-page'

export const test = base.extend<{ calendarPage: CalendarPage }>({
	calendarPage: async ({ page }, use) => {
		await mockHomeBankNavigation(page)
		await use(new CalendarPage(page))
	},
})

export { expect } from '@playwright/test'
