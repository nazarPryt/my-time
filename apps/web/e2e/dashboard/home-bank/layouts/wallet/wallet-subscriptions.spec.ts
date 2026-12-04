import type { Page } from '@playwright/test'
import { WALLET_TEST_IDS as W } from '@/features/home-bank/layouts/wallet/test-ids'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { expect, test } from '../../home-bank.fixtures'
import { enableHomeBank, mockHomeBank } from '../../home-bank.mocks'
import { SubscriptionForm } from '../../subscription-form'
import {
	DOMAIN,
	INTERNET,
	OLD_GYM,
	SUBSCRIPTIONS,
	VPS,
} from '../../subscriptions.mocks'

test.use({ locale: 'en-US' })

const pass = (page: Page, id: string) => page.getByTestId(W.pass(id))

test.beforeEach(async ({ page, homeBankPage }) => {
	await enableHomeBank(page)
	await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
	await mockHomeBankLayout(page, 'wallet')
	await homeBankPage.goto()
})

test.describe('Wallet: subscriptions', () => {
	test('shows each bill as a pass with a countdown, soonest first', async ({
		page,
	}) => {
		const passes = page.getByTestId(W.passes)
		await expect(page.getByTestId(W.passesCost)).toHaveText('≈ €31.00 / month')
		await expect(passes.getByTestId(W.passName)).toHaveText([
			'VPS',
			'Internet',
			'Domain',
		])
		await expect(pass(page, VPS.id).getByTestId(W.passCountdown)).toHaveText(
			'In 3 days',
		)
		await expect(pass(page, VPS.id)).toHaveAttribute('data-due-soon', 'true')
		await expect(pass(page, INTERNET.id).getByTestId(W.passStub)).toHaveText(
			'Every month3 Dec',
		)
		await expect(pass(page, DOMAIN.id).getByTestId(W.passAmount)).toHaveText(
			'€12.00',
		)

		await expect(pass(page, OLD_GYM.id)).toHaveCount(0)
		await page.getByTestId(W.cancelledPasses).click()
		await expect(
			pass(page, OLD_GYM.id).getByTestId(W.passCountdown),
		).toHaveText('Cancelled')
	})

	test('the add tile and the pass menu open the shared form', async ({
		page,
	}) => {
		const form = new SubscriptionForm(page)

		await page.getByTestId(W.addPass).click()
		await expect(form.dialog).toContainText('Add subscription')
		await page.keyboard.press('Escape')

		await form.menu(
			pass(page, VPS.id),
			'edit',
			pass(page, VPS.id).getByTestId(W.passMenu),
		)
		await expect(form.name).toHaveValue('VPS')
	})
})
