import type { Page } from '@playwright/test'
import { CALENDAR_TEST_IDS as C } from '@/features/home-bank/layouts/calendar/test-ids'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import { expect, test } from '../../home-bank.fixtures'
import { enableHomeBank, mockHomeBank } from '../../home-bank.mocks'
import { SubscriptionForm } from '../../subscription-form'
import {
	INTERNET,
	OLD_GYM,
	SUBSCRIPTIONS,
	VPS,
} from '../../subscriptions.mocks'

test.use({ locale: 'en-US' })

const item = (page: Page, id: string) => page.getByTestId(C.agendaItem(id))

test.beforeEach(async ({ page, homeBankPage }) => {
	await enableHomeBank(page)
	await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
	await mockHomeBankLayout(page, 'calendar')
	await homeBankPage.goto()
})

test.describe('Calendar: subscriptions', () => {
	test('marks the days bills fall on', async ({ page }) => {
		const day = page.getByTestId(C.day('2026-11-29'))
		await expect(day.getByTestId(C.dayBill)).toBeVisible()
		await expect(day).toHaveAccessibleName(/bills due: VPS$/)
		await expect(
			page.getByTestId(C.day('2026-11-28')).getByTestId(C.dayBill),
		).toHaveCount(0)
	})

	test('lists the bills ahead on a timeline, and shows a bill’s day', async ({
		page,
	}) => {
		const agenda = page.getByTestId(C.agenda)
		await expect(page.getByTestId(C.agendaCost)).toHaveText('≈ €31.00 / month')
		await expect(agenda.getByTestId(C.agendaName)).toHaveText([
			'VPS',
			'Internet',
			'Domain',
		])
		await expect(item(page, VPS.id).getByTestId(C.agendaDate)).toHaveText(
			'Sun29Nov',
		)
		await expect(item(page, VPS.id)).toHaveAttribute('data-due-soon', 'true')
		await expect(item(page, INTERNET.id)).toContainText(
			'In 7 days · Every month',
		)

		await item(page, INTERNET.id).getByTestId(C.agendaShowDay).click()
		await expect(page.getByTestId(C.day('2026-12-03'))).toHaveAttribute(
			'aria-pressed',
			'true',
		)
		await expect(
			page.getByTestId(C.day('2026-12-03')).getByTestId(C.dayBill),
		).toBeVisible()

		await page.getByTestId(C.cancelledBills).click()
		await expect(item(page, OLD_GYM.id)).toContainText('Gym')
	})

	test('Add bill opens the shared form', async ({ page }) => {
		const form = new SubscriptionForm(page)
		await page.getByTestId(C.addBill).click()
		await expect(form.dialog).toContainText('Add subscription')
	})
})
