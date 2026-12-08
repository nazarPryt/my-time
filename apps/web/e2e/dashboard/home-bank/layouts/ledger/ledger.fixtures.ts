import { test as base } from '../../home-bank.fixtures'
import { LedgerPage } from './ledger-page'

export const test = base.extend<{ ledgerPage: LedgerPage }>({
	ledgerPage: async ({ page, homeBankPage: _ }, use) => {
		await use(new LedgerPage(page))
	},
})

export { expect } from '@playwright/test'
