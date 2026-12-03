import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { test as base } from '../../home-bank.fixtures'
import { enableHomeBank } from '../../home-bank.mocks'
import { WalletPage } from './wallet-page'

/** Home Bank on, in the Wallet layout, with the usual reads mocked. */
export const test = base.extend<{ walletPage: WalletPage }>({
	walletPage: async ({ page, homeBankPage: _ }, use) => {
		await enableHomeBank(page)
		await mockHomeBankLayout(page, 'wallet')
		await use(new WalletPage(page))
	},
})

export { expect } from '@playwright/test'
