import { test as base } from '../../support/dashboard.fixtures'
import { mockHomeBankNavigation } from './home-bank.mocks'
import { HomeBankPage } from './home-bank-page'

export const test = base.extend<{ homeBankPage: HomeBankPage }>({
	homeBankPage: async ({ page }, use) => {
		await mockHomeBankNavigation(page)
		await use(new HomeBankPage(page))
	},
})

export { expect } from '@playwright/test'
