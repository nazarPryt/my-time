import { HOME_BANK_ERRORS } from '@my-time/contracts'
import { expect, test } from './home-bank.fixtures'
import {
	API_BANK_ACCOUNTS,
	API_BANK_SUBSCRIPTION_BY_ID,
	API_BANK_SUBSCRIPTION_CANCEL,
	API_BANK_SUBSCRIPTIONS,
	API_BANK_SUMMARY,
	API_BANK_TRANSACTIONS_OF_MONTH,
	enableHomeBank,
	MOCK_ACCOUNTS,
	MOCK_CARD,
	mockBankResponse,
	mockHomeBank,
	NO_SUBSCRIPTIONS,
} from './home-bank.mocks'
import {
	DOMAIN,
	INTERNET,
	OLD_GYM,
	SUBSCRIPTIONS,
	USD_ACCOUNT,
	VPS,
} from './subscriptions.mocks'
import { SubscriptionsDialog } from './subscriptions-dialog'

test.use({ locale: 'en-US' })

test.beforeEach(async ({ page }) => {
	await enableHomeBank(page)
})

/** Records each request to `pattern` with `method`, after answering it with `body`. */
async function recordRequests(
	page: import('@playwright/test').Page,
	pattern: string,
	method: string,
	body: unknown,
	status = 200,
) {
	const bodies: unknown[] = []
	await page.route(pattern, (route) => {
		const request = route.request()
		if (request.method() !== method) return route.fallback()
		bodies.push(request.postDataJSON())
		if (body === undefined) return route.fulfill({ status })
		return route.fulfill({
			status,
			contentType: 'application/json',
			body: JSON.stringify(body),
		})
	})
	return bodies
}

test.describe('Home Bank subscriptions', () => {
	test('the header shows the monthly cost; the dialog lists them by next charge', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const subscriptions = new SubscriptionsDialog(page)
		await homeBankPage.goto()

		await expect(subscriptions.button).toHaveAccessibleName(
			'Subscriptions: ≈ €31.00 / month',
		)
		await subscriptions.open()
		await expect(subscriptions.monthlyCost).toHaveText('≈ €31.00 / month')
		await expect(subscriptions.rowNames(subscriptions.list)).toHaveText([
			'VPS',
			'Internet',
			'Domain',
		])
		await expect(subscriptions.rowPart(VPS.id, 'rowDueSoon')).toBeVisible()
		await expect(subscriptions.row(VPS.id)).toHaveAttribute(
			'data-due-soon',
			'true',
		)
		await expect(subscriptions.rowPart(INTERNET.id, 'rowDueSoon')).toHaveCount(
			0,
		)
		await expect(subscriptions.rowPart(VPS.id, 'rowAmount')).toHaveText('€5.00')
		await expect(subscriptions.rowPart(DOMAIN.id, 'rowSchedule')).toHaveText(
			'Every year',
		)
		await expect(subscriptions.rowPart(INTERNET.id, 'rowNextDue')).toHaveText(
			'3 Dec 2026',
		)

		// Cancelled ones wait, collapsed, below the list.
		await expect(subscriptions.cancelledToggle).toHaveText('Cancelled (1)')
		await expect(subscriptions.row(OLD_GYM.id)).toBeHidden()
		await subscriptions.cancelledToggle.click()
		await expect(subscriptions.row(OLD_GYM.id)).toBeVisible()
	})

	test('adds a subscription and refreshes balances and the month', async ({
		page,
		homeBankPage,
	}) => {
		const subscriptions = new SubscriptionsDialog(page)
		await homeBankPage.goto()
		await subscriptions.open()
		await expect(subscriptions.empty).toBeVisible()

		const created = await recordRequests(
			page,
			API_BANK_SUBSCRIPTIONS,
			'POST',
			{
				...VPS,
				name: 'Phone',
			},
			201,
		)
		await subscriptions.add.click()
		await expect(subscriptions.currency).toHaveText('(EUR)')
		await expect(subscriptions.every).toHaveValue('1')
		await subscriptions.name.fill('Phone')
		await subscriptions.amount.fill('12,50')
		await subscriptions.every.fill('4')
		await subscriptions.unit.click()
		await subscriptions.unitOption('week').click()
		await subscriptions.nextDueOn.fill('2026-11-30')

		const refreshes = Promise.all([
			page.waitForRequest(API_BANK_ACCOUNTS),
			page.waitForRequest(API_BANK_TRANSACTIONS_OF_MONTH),
			page.waitForRequest(API_BANK_SUMMARY),
		])
		await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, {
			subscriptions: [{ ...VPS, name: 'Phone' }],
			monthlyCost: [{ currency: 'EUR', amountMinor: 500 }],
		})
		await subscriptions.submit.click()
		await refreshes

		expect(created).toEqual([
			{
				name: 'Phone',
				amountMinor: 1_250,
				accountId: MOCK_CARD.id,
				categoryId: null,
				unit: 'week',
				every: 4,
				nextDueOn: '2026-11-30',
			},
		])
		await expect(subscriptions.rowNames(subscriptions.list)).toHaveText([
			'Phone',
		])
		// The page behind a modal is hidden from assistive tech: close it first.
		await page.keyboard.press('Escape')
		await expect(subscriptions.button).toHaveAccessibleName(
			'Subscriptions: ≈ €5.00 / month',
		)
	})

	test('validates the form before sending it', async ({
		page,
		homeBankPage,
	}) => {
		const subscriptions = new SubscriptionsDialog(page)
		await homeBankPage.goto()
		await subscriptions.open()
		await subscriptions.add.click()
		await subscriptions.every.fill('11')
		await subscriptions.unit.click()
		await subscriptions.unitOption('year').click()
		await subscriptions.submit.click()

		await expect(subscriptions.dialog).toContainText('Enter a name')
		await expect(subscriptions.dialog).toContainText(
			'Enter an amount above 0, like 12.50',
		)
		await expect(subscriptions.dialog).toContainText(
			'Enter a whole number from 1 to 10',
		)
	})

	test('shows the server’s reason when it refuses a save', async ({
		page,
		homeBankPage,
	}) => {
		const subscriptions = new SubscriptionsDialog(page)
		await mockBankResponse(
			page,
			API_BANK_SUBSCRIPTIONS,
			HOME_BANK_ERRORS.NEXT_DUE_IN_PAST,
			{ method: 'POST', status: 400 },
		)
		await homeBankPage.goto()
		await subscriptions.open()
		await subscriptions.add.click()
		await subscriptions.name.fill('VPS')
		await subscriptions.amount.fill('5')
		await subscriptions.submit.click()

		await expect(subscriptions.formError).toHaveText(
			HOME_BANK_ERRORS.NEXT_DUE_IN_PAST.message,
		)
	})

	test('an edit sends only what changed, so the schedule keeps its anchor', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const subscriptions = new SubscriptionsDialog(page)
		const patched = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_BY_ID,
			'PATCH',
			{ ...INTERNET, amountMinor: 2_900 },
		)
		await homeBankPage.goto()
		await subscriptions.open()

		await subscriptions.rowAction(INTERNET.id, 'edit').click()
		await expect(subscriptions.name).toHaveValue('Internet')
		await expect(subscriptions.nextDueOn).toHaveValue('2026-12-03')
		await subscriptions.amount.fill('29')
		await subscriptions.submit.click()

		await expect(subscriptions.list).toBeVisible()
		expect(patched).toEqual([
			{
				name: 'Internet',
				amountMinor: 2_900,
				accountId: MOCK_CARD.id,
				categoryId: null,
			},
		])
	})

	test('moving to an account in another currency asks for the amount again', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, {
			accounts: [...MOCK_ACCOUNTS, USD_ACCOUNT],
			subscriptions: SUBSCRIPTIONS,
		})
		const subscriptions = new SubscriptionsDialog(page)
		await homeBankPage.goto()
		await subscriptions.open()

		await subscriptions.rowAction(VPS.id, 'edit').click()
		await expect(subscriptions.amount).toHaveValue('5.00')
		await subscriptions.account.click()
		await subscriptions.accountOption(USD_ACCOUNT.id).click()

		await expect(subscriptions.currency).toHaveText('(USD)')
		await expect(subscriptions.amount).toHaveValue('')
	})

	test('restarting a cancelled subscription sends a new next charge date', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const subscriptions = new SubscriptionsDialog(page)
		const patched = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_BY_ID,
			'PATCH',
			{ ...OLD_GYM, active: true, cancelledAt: null, nextDueOn: '2026-11-26' },
		)
		await homeBankPage.goto()
		await subscriptions.open()
		await subscriptions.cancelledToggle.click()

		await subscriptions.rowAction(OLD_GYM.id, 'restart').click()
		// Its old date has passed, so the form starts on today.
		await expect(subscriptions.nextDueOn).toHaveValue('2026-11-26')
		await subscriptions.submit.click()

		await expect(subscriptions.list).toBeVisible()
		expect(patched).toEqual([
			expect.objectContaining({ nextDueOn: '2026-11-26' }),
		])
	})

	test('cancels and deletes from the list', async ({ page, homeBankPage }) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const subscriptions = new SubscriptionsDialog(page)
		const cancels = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_CANCEL,
			'POST',
			{ ...VPS, active: false, dueSoon: false },
		)
		const deletes = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_BY_ID,
			'DELETE',
			undefined,
			204,
		)
		await homeBankPage.goto()
		await subscriptions.open()

		await subscriptions.rowAction(VPS.id, 'cancel').click()
		await expect.poll(() => cancels.length).toBe(1)

		await subscriptions.rowAction(DOMAIN.id, 'delete').click()
		await expect(homeBankPage.confirmDialog).toContainText('Delete Domain?')
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect.poll(() => deletes.length).toBe(1)
		expect(page.url()).toContain('/dashboard/home-bank')
	})

	test('shows why a cancel failed', async ({ page, homeBankPage }) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const subscriptions = new SubscriptionsDialog(page)
		await mockBankResponse(
			page,
			API_BANK_SUBSCRIPTION_CANCEL,
			{},
			{
				method: 'POST',
				status: 500,
			},
		)
		await homeBankPage.goto()
		await subscriptions.open()

		await subscriptions.rowAction(VPS.id, 'cancel').click()

		await expect(subscriptions.actionError).toHaveText(
			'Could not cancel the subscription. Try again.',
		)
	})

	test('a failed load never breaks the page, and the dialog can retry', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, {}, { status: 500 })
		const subscriptions = new SubscriptionsDialog(page)
		await homeBankPage.goto()

		await expect(homeBankPage.addTransactionButton.first()).toBeVisible()
		await expect(subscriptions.button).toHaveAccessibleName('Subscriptions')
		await subscriptions.open()
		await expect(subscriptions.error).toBeVisible()

		await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, NO_SUBSCRIPTIONS)
		await subscriptions.retry.click()
		await expect(subscriptions.empty).toBeVisible()
	})
})
