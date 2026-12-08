import { HOME_BANK_ERRORS } from '@my-time/contracts'
import type { Page } from '@playwright/test'
import { CLASSIC_TEST_IDS as C } from '@/features/home-bank/layouts/classic/test-ids'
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
import { SubscriptionForm } from './subscription-form'
import { recordRequests } from './subscription-requests'
import {
	DOMAIN,
	INTERNET,
	OLD_GYM,
	SUBSCRIPTIONS,
	USD_ACCOUNT,
	VPS,
} from './subscriptions.mocks'

// The behaviour every layout shares (form, menu, refreshes), through Classic,
// the default layout. Each layout's own look is in layouts/<id>/.

test.use({ locale: 'en-US' })

test.beforeEach(async ({ page }) => {
	await enableHomeBank(page)
})

const card = (page: Page, id: string) => page.getByTestId(C.subscription(id))
const section = (page: Page) => page.getByTestId(C.subscriptions)

test.describe('Home Bank subscriptions (Classic)', () => {
	test('one card per subscription, by next charge, with the monthly cost', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		await homeBankPage.goto()

		await expect(page.getByTestId(C.subscriptionsCost)).toHaveText(
			'≈ €31.00 / month',
		)
		await expect(
			section(page).getByTestId(C.subscriptionName).filter({ visible: true }),
		).toHaveText(['VPS', 'Internet', 'Domain'])
		await expect(card(page, VPS.id)).toHaveAttribute('data-due-soon', 'true')
		await expect(
			card(page, VPS.id).getByTestId(C.subscriptionDueSoon),
		).toHaveText('In 3 days')
		await expect(
			card(page, INTERNET.id).getByTestId(C.subscriptionDueSoon),
		).toHaveCount(0)
		await expect(
			card(page, VPS.id).getByTestId(C.subscriptionAmount),
		).toHaveText('€5.00')
		await expect(card(page, DOMAIN.id)).toContainText('Every year · Main card')
		await expect(
			card(page, INTERNET.id).getByTestId(C.subscriptionNextDue),
		).toHaveText('3 Dec 2026')

		// Cancelled ones wait, collapsed, below the cards.
		await expect(page.getByTestId(C.cancelledToggle)).toHaveText(
			'Cancelled (1)',
		)
		await expect(card(page, OLD_GYM.id)).toBeHidden()
		await page.getByTestId(C.cancelledToggle).click()
		await expect(card(page, OLD_GYM.id)).toContainText('Cancelled')
	})

	test('adds a subscription and refreshes balances and the month', async ({
		page,
		homeBankPage,
	}) => {
		const form = new SubscriptionForm(page)
		await homeBankPage.goto()
		await expect(page.getByTestId(C.addSubscription)).toContainText(
			'recorded on each due date',
		)

		const created = await recordRequests(
			page,
			API_BANK_SUBSCRIPTIONS,
			'POST',
			{ ...VPS, name: 'Phone' },
			201,
		)
		await page.getByTestId(C.addSubscription).click()
		await expect(form.currency).toHaveText('(EUR)')
		await expect(form.every).toHaveValue('1')
		// A new one asks for its first charge, written out whatever the locale.
		await expect(form.dialog.getByText('First charge on')).toBeVisible()
		await expect(form.nextDueOn).toHaveText('Thu, 26 Nov 2026')
		await form.name.fill('Phone')
		await form.amount.fill('12,50')
		await form.every.fill('4')
		await form.unit.click()
		await form.unitOption('week').click()
		await form.pickDate('2026-11-30')

		const refreshes = Promise.all([
			page.waitForRequest(API_BANK_ACCOUNTS),
			page.waitForRequest(API_BANK_TRANSACTIONS_OF_MONTH),
			page.waitForRequest(API_BANK_SUMMARY),
		])
		await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, {
			subscriptions: [{ ...VPS, name: 'Phone' }],
			monthlyCost: [{ currency: 'EUR', amountMinor: 500 }],
		})
		await form.submit.click()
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
		await expect(form.dialog).toBeHidden()
		await expect(card(page, VPS.id)).toContainText('Phone')
		await expect(page.getByTestId(C.subscriptionsCost)).toHaveText(
			'≈ €5.00 / month',
		)
	})

	test('validates the form before sending it', async ({
		page,
		homeBankPage,
	}) => {
		const form = new SubscriptionForm(page)
		await homeBankPage.goto()
		await page.getByTestId(C.addSubscription).click()
		await form.every.fill('11')
		await form.unit.click()
		await form.unitOption('year').click()
		await form.submit.click()

		await expect(form.dialog).toContainText('Enter a name')
		await expect(form.dialog).toContainText(
			'Enter an amount above 0, like 12.50',
		)
		await expect(form.dialog).toContainText('Enter a whole number from 1 to 10')
	})

	test('shows the server’s reason when it refuses a save', async ({
		page,
		homeBankPage,
	}) => {
		const form = new SubscriptionForm(page)
		await mockBankResponse(
			page,
			API_BANK_SUBSCRIPTIONS,
			HOME_BANK_ERRORS.NEXT_DUE_IN_PAST,
			{ method: 'POST', status: 400 },
		)
		await homeBankPage.goto()
		await page.getByTestId(C.addSubscription).click()
		await form.name.fill('VPS')
		await form.amount.fill('5')
		await form.submit.click()

		await expect(form.error).toHaveText(
			HOME_BANK_ERRORS.NEXT_DUE_IN_PAST.message,
		)
	})

	test('an edit sends only what changed, so the schedule keeps its anchor', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const form = new SubscriptionForm(page)
		const patched = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_BY_ID,
			'PATCH',
			{ ...INTERNET, amountMinor: 2_900 },
		)
		await homeBankPage.goto()

		await form.menu(card(page, INTERNET.id), 'edit')
		await expect(form.name).toHaveValue('Internet')
		await expect(form.nextDueOn).toHaveAttribute('data-value', '2026-12-03')
		await expect(form.dialog.getByText('Next charge on')).toBeVisible()
		await form.amount.fill('29')
		await form.submit.click()

		await expect(form.dialog).toBeHidden()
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
		const form = new SubscriptionForm(page)
		await homeBankPage.goto()

		await form.menu(card(page, VPS.id), 'edit')
		await expect(form.amount).toHaveValue('5.00')
		await form.account.click()
		await form.accountOption(USD_ACCOUNT.id).click()

		await expect(form.currency).toHaveText('(USD)')
		await expect(form.amount).toHaveValue('')
	})

	test('restarting a cancelled subscription sends a new next charge date', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const form = new SubscriptionForm(page)
		const patched = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_BY_ID,
			'PATCH',
			{ ...OLD_GYM, active: true, cancelledAt: null, nextDueOn: '2026-11-26' },
		)
		await homeBankPage.goto()
		await page.getByTestId(C.cancelledToggle).click()

		await form.menu(card(page, OLD_GYM.id), 'restart')
		// Its old date has passed, so the form starts on today.
		await expect(form.nextDueOn).toHaveAttribute('data-value', '2026-11-26')
		await form.submit.click()

		await expect(form.dialog).toBeHidden()
		expect(patched).toEqual([
			expect.objectContaining({ nextDueOn: '2026-11-26' }),
		])
	})

	test('cancels and deletes from the card menu', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const form = new SubscriptionForm(page)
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

		await form.menu(card(page, VPS.id), 'cancel')
		await expect(homeBankPage.confirmDialog).toContainText('Cancel VPS?')
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect.poll(() => cancels.length).toBe(1)

		await form.menu(card(page, DOMAIN.id), 'delete')
		await expect(homeBankPage.confirmDialog).toContainText('Delete Domain?')
		await homeBankPage.confirmDialogConfirmBtn.click()
		await expect.poll(() => deletes.length).toBe(1)
	})

	test('keeping a subscription in the cancel confirmation sends nothing', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const form = new SubscriptionForm(page)
		const cancels = await recordRequests(
			page,
			API_BANK_SUBSCRIPTION_CANCEL,
			'POST',
			{ ...VPS, active: false, dueSoon: false },
		)
		await homeBankPage.goto()

		await form.menu(card(page, VPS.id), 'cancel')
		await expect(homeBankPage.confirmDialog).toContainText('Cancel VPS?')
		await homeBankPage.confirmDialogCancelBtn.click()

		await expect(homeBankPage.confirmDialog).toBeHidden()
		expect(cancels).toHaveLength(0)
	})

	test('shows why a cancel failed', async ({ page, homeBankPage }) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		const form = new SubscriptionForm(page)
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

		await form.menu(card(page, VPS.id), 'cancel')
		await homeBankPage.confirmDialogConfirmBtn.click()

		await expect(page.getByTestId(C.subscriptionsActionError)).toHaveText(
			'Could not cancel the subscription. Try again.',
		)
	})

	test('a failed load never breaks the page, and can be retried', async ({
		page,
		homeBankPage,
	}) => {
		await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, {}, { status: 500 })
		await homeBankPage.goto()

		await expect(homeBankPage.addTransactionButton.first()).toBeVisible()
		await expect(page.getByTestId(C.subscriptionsError)).toBeVisible()

		await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, NO_SUBSCRIPTIONS)
		await page.getByTestId(C.subscriptionsRetry).click()
		await expect(page.getByTestId(C.addSubscription)).toBeVisible()
		await expect(page.getByTestId(C.subscriptionsError)).toBeHidden()
	})

	test('the header has no subscriptions control', async ({
		page,
		homeBankPage,
	}) => {
		await mockHomeBank(page, { subscriptions: SUBSCRIPTIONS })
		await homeBankPage.goto()
		await expect(section(page)).toBeVisible()
		await expect(page.locator('header').getByText('Subscriptions')).toHaveCount(
			0,
		)
	})
})
