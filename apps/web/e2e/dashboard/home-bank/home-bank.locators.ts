import type { Locator, Page } from '@playwright/test'
import { HOME_BANK_TEST_IDS } from '@/pages/home-bank/test-ids'
import { DASHBOARD_TEST_IDS } from '@/shared/ui/test-ids'
import { BaseLocators } from '../base-locators'

export class HomeBankLocators extends BaseLocators {
	readonly homeBank: Locator
	readonly dashboardHome: Locator

	constructor(page: Page) {
		super(page)
		this.homeBank = page.getByTestId(HOME_BANK_TEST_IDS.page)
		this.dashboardHome = page.getByTestId(DASHBOARD_TEST_IDS.home)
	}
}
