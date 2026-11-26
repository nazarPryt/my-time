import type { LinkProps } from '@tanstack/react-router'
import { HomeBankLocators } from './home-bank.locators'

export const HOME_BANK_PATH: LinkProps['to'] = '/dashboard/home-bank'

export class HomeBankPage extends HomeBankLocators {
	async goto() {
		await this.page.goto(HOME_BANK_PATH)
	}
}
