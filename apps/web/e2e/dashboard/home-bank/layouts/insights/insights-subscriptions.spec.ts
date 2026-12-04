import type { Page } from '@playwright/test'
import { INSIGHTS_TEST_IDS as I } from '@/features/home-bank/layouts/insights/test-ids'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { expect, test } from '../../home-bank.fixtures'
import {
	API_BANK_SUBSCRIPTION_BY_ID,
	enableHomeBank,
	mockHomeBank,
} from '../../home-bank.mocks'
import { SubscriptionForm } from '../../subscription-form'
import { recordRequests } from '../../subscription-requests'
import { DOMAIN, INTERNET, SUBSCRIPTIONS, VPS } from '../../subscriptions.mocks'

test.use({ locale: 'en-US' })

const row = (page: Page, id: string) => page.getByTestId(I.subscription(id))

test.beforeEach(async ({ page, homeBankPage }) => {
	await enableHomeBank(page)
	await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
	await mockHomeBankLayout(page, 'insights')
	await homeBankPage.goto()
})

test.describe('Month Insights: subscriptions', () => {
	test('shows the monthly cost and each bill’s share of it, largest first', async ({
		page,
	}) => {
		await expect(page.getByTestId(I.subscriptionsTotal)).toHaveText(
			'≈ €31.00/ month',
		)
		await expect(page.getByTestId(I.subscriptionsBar)).toBeVisible()
		const shares = page
			.getByTestId(I.subscriptions)
			.getByTestId(I.subscriptionShare)
		await expect(shares).toHaveText(['81%', '16%', '3%'])
		await expect(
			row(page, INTERNET.id).getByTestId(I.subscriptionMonthly),
		).toHaveText('€25.00')
		await expect(
			row(page, DOMAIN.id).getByTestId(I.subscriptionDetail),
		).toHaveText('€12.00 every year · next 1 Mar · Main card')
		await expect(row(page, VPS.id)).toHaveAttribute('data-due-soon', 'true')
	})

	test('deletes a bill from its menu after confirming', async ({
		page,
		homeBankPage,
	}) => {
		const form = new SubscriptionForm(page)
		const deletes = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_BY_ID,
			'DELETE',
			undefined,
			204,
		)

		await form.menu(row(page, DOMAIN.id), 'delete')
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect.poll(() => deletes.length).toBe(1)
	})
})
