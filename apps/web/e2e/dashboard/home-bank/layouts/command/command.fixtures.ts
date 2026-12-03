import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { test as base } from '../../home-bank.fixtures'
import { enableHomeBank } from '../../home-bank.mocks'
import { CommandPage } from './command-page'

/** Home Bank with the Command Bar layout chosen and the feature on. */
export const test = base.extend<{ commandPage: CommandPage }>({
	commandPage: async ({ page, homeBankPage: _ }, use) => {
		await enableHomeBank(page)
		await mockHomeBankLayout(page, 'command')
		await use(new CommandPage(page))
	},
})

export { expect } from '@playwright/test'
