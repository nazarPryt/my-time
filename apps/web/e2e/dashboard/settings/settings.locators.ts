import type { Locator, Page } from '@playwright/test'
import { HOME_BANK_TEST_IDS } from '@/features/home-bank/test-ids'
import { SETTINGS_TEST_IDS } from '@/pages/settings/test-ids'
import { DASHBOARD_TEST_IDS } from '@/shared/ui/test-ids'
import { BaseLocators } from '../base-locators'

export class SettingsLocators extends BaseLocators {
	readonly settings: Locator
	readonly sections: Locator
	readonly placeholders: Locator
	readonly dashboardHome: Locator
	readonly homeBankLayoutPicker: Locator
	readonly saveError: Locator

	constructor(page: Page) {
		super(page)
		this.settings = page.getByTestId(SETTINGS_TEST_IDS.page)
		this.sections = this.settings.getByTestId(SETTINGS_TEST_IDS.section)
		this.placeholders = this.settings.getByTestId(SETTINGS_TEST_IDS.placeholder)
		this.dashboardHome = page.getByTestId(DASHBOARD_TEST_IDS.home)
		this.homeBankLayoutPicker = page.getByTestId(
			HOME_BANK_TEST_IDS.layoutPicker,
		)
		this.saveError = page.getByTestId(SETTINGS_TEST_IDS.saveError)
	}

	/** The radio button of one Home Bank layout card. */
	homeBankLayout(id: string): Locator {
		return this.page
			.getByTestId(HOME_BANK_TEST_IDS.layoutOption(id))
			.getByRole('radio')
	}
}
