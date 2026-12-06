import type { Page } from '@playwright/test'
import { LEDGER_TEST_IDS as L } from '@/features/home-bank/layouts/ledger/test-ids'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { expect, test } from '../../home-bank.fixtures'
import {
	API_BANK_SUBSCRIPTION_CANCEL,
	enableHomeBank,
	mockHomeBank,
} from '../../home-bank.mocks'
import { SubscriptionForm } from '../../subscription-form'
import { recordRequests } from '../../subscription-requests'
import {
	INTERNET,
	OLD_GYM,
	SUBSCRIPTIONS,
	VPS,
} from '../../subscriptions.mocks'

test.use({ locale: 'en-US' })

const bill = (page: Page, id: string) => page.getByTestId(L.bill(id))

test.beforeEach(async ({ page, homeBankPage }) => {
	await enableHomeBank(page)
	await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
	await mockHomeBankLayout(page, 'ledger')
	await homeBankPage.goto()
})

test.describe('Quick Ledger: subscriptions', () => {
	test('lists bills as ledger lines with a date stub, soonest first', async ({
		page,
	}) => {
		const bills = page.getByTestId(L.bills)
		await expect(page.getByTestId(L.billsCost)).toHaveText('≈ €31.00 / month')
		await expect(bills.getByTestId(L.billName)).toHaveText([
			'VPS',
			'Internet',
			'Domain',
		])
		await expect(bill(page, VPS.id).getByTestId(L.billDay)).toHaveText('Nov29')
		await expect(bill(page, VPS.id)).toHaveAttribute('data-due-soon', 'true')
		await expect(bill(page, VPS.id).getByTestId(L.billAmount)).toHaveText(
			'−€5.00',
		)
		await expect(bill(page, INTERNET.id).getByTestId(L.billMeta)).toHaveText(
			'Every month · Main card',
		)

		await page.getByTestId(L.cancelledBills).click()
		await expect(bill(page, OLD_GYM.id).getByTestId(L.billMeta)).toContainText(
			'Cancelled',
		)
		await expect(
			bill(page, OLD_GYM.id).getByTestId(L.billRestart),
		).toBeAttached()
	})

	test('edits and cancels from the line’s own buttons', async ({
		page,
		homeBankPage,
	}) => {
		const form = new SubscriptionForm(page)
		const cancels = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_CANCEL,
			'POST',
			{ ...VPS, active: false },
		)

		await bill(page, INTERNET.id).hover()
		await bill(page, INTERNET.id).getByTestId(L.billEdit).click()
		await expect(form.name).toHaveValue('Internet')
		await page.keyboard.press('Escape')

		await bill(page, VPS.id).hover()
		await bill(page, VPS.id).getByTestId(L.billCancel).click()
		await expect(homeBankPage.confirmDialog).toContainText('Cancel VPS?')
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect.poll(() => cancels.length).toBe(1)
	})
})
