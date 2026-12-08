import {
	API_PREFIX,
	type BankAccount,
	type BankCategory,
	type BankMonthSummary,
	type BankSubscriptionOverview,
	type BankTransaction,
	HOME_BANK_ROUTES,
	type HomeBankTelegramStatus,
	type Month,
} from '@my-time/contracts'
import type { Page, Route } from '@playwright/test'
import { mockFeatureFlags } from '../../support/feature-flags.mocks'
import { mockTimeTrackerWeekly } from '../home/home.mocks'
import { mockWorkoutProgress } from '../workout/workout.mocks'

const base = `${API_PREFIX}${HOME_BANK_ROUTES.prefix}`
export const API_BANK_ACCOUNTS = `**${base}${HOME_BANK_ROUTES.accounts}`
export const API_BANK_ACCOUNT_BY_ID = `**${base}${HOME_BANK_ROUTES.accounts}/*`
export const API_BANK_CATEGORIES = `**${base}${HOME_BANK_ROUTES.categories}`
export const API_BANK_TRANSACTIONS = `**${base}${HOME_BANK_ROUTES.transactions}`
export const API_BANK_TRANSACTIONS_OF_MONTH = `**${base}${HOME_BANK_ROUTES.transactions}?*`
export const API_BANK_TRANSACTION_BY_ID = `**${base}${HOME_BANK_ROUTES.transactions}/*`
export const API_BANK_SUMMARY = `**${base}${HOME_BANK_ROUTES.summary}?*`
export const API_BANK_SUBSCRIPTIONS = `**${base}${HOME_BANK_ROUTES.subscriptions}`
export const API_BANK_SUBSCRIPTION_BY_ID = `**${base}${HOME_BANK_ROUTES.subscriptions}/*`
export const API_BANK_SUBSCRIPTION_CANCEL = `**${base}${HOME_BANK_ROUTES.subscriptions}/*/cancel`
export const API_BANK_TELEGRAM = `**${base}${HOME_BANK_ROUTES.telegram}`
export const API_BANK_TELEGRAM_LINK = `**${base}${HOME_BANK_ROUTES.telegramLink}`

export const MOCK_TELEGRAM_LINK =
	'https://t.me/home_bank_test_bot?start=test-link'
export const MOCK_TELEGRAM_OFF: HomeBankTelegramStatus = {
	connected: false,
	available: true,
}
export const MOCK_TELEGRAM_ON: HomeBankTelegramStatus = {
	connected: true,
	available: true,
}

/** Every spec runs on 26 November 2026, so "this month" is fixed. */
export const MOCK_NOW = new Date('2026-11-26T12:00:00')
export const MOCK_MONTH: Month = '2026-11'
export const MOCK_TODAY = '2026-11-26'

export const MOCK_CARD: BankAccount = {
	id: 'a1111111-1111-4111-8111-111111111111',
	name: 'Main card',
	currency: 'EUR',
	openingBalanceMinor: 0,
	balanceMinor: 84_320,
	isDefault: true,
	createdAt: '2026-11-01T09:00:00.000Z',
}
export const MOCK_CASH: BankAccount = {
	id: 'a2222222-2222-4222-8222-222222222222',
	name: 'Cash',
	currency: 'EUR',
	openingBalanceMinor: 5_000,
	balanceMinor: 4_500,
	isDefault: false,
	createdAt: '2026-11-02T09:00:00.000Z',
}
export const MOCK_ACCOUNTS = [MOCK_CARD, MOCK_CASH]

export const MOCK_GROCERIES: BankCategory = {
	id: 'c1111111-1111-4111-8111-111111111111',
	name: 'Groceries',
	kind: 'expense',
}
export const MOCK_RESTAURANTS: BankCategory = {
	id: 'c2222222-2222-4222-8222-222222222222',
	name: 'Restaurants',
	kind: 'expense',
}
export const MOCK_SALARY: BankCategory = {
	id: 'c3333333-3333-4333-8333-333333333333',
	name: 'Salary',
	kind: 'income',
}
export const MOCK_CATEGORIES = [MOCK_SALARY, MOCK_GROCERIES, MOCK_RESTAURANTS]

export const MOCK_SALARY_PAYMENT: BankTransaction = {
	id: 'b1111111-1111-4111-8111-111111111111',
	accountId: MOCK_CARD.id,
	categoryId: MOCK_SALARY.id,
	kind: 'income',
	amountMinor: 210_000,
	occurredOn: '2026-11-25',
	note: null,
	source: 'web',
	subscriptionId: null,
	createdAt: '2026-11-25T09:00:00.000Z',
}
export const MOCK_WEEKLY_SHOP: BankTransaction = {
	id: 'b2222222-2222-4222-8222-222222222222',
	accountId: MOCK_CARD.id,
	categoryId: MOCK_GROCERIES.id,
	kind: 'expense',
	amountMinor: 1_250,
	occurredOn: '2026-11-24',
	note: 'weekly shop',
	source: 'telegram',
	subscriptionId: null,
	createdAt: '2026-11-24T18:00:00.000Z',
}
export const MOCK_TRANSACTIONS = [MOCK_SALARY_PAYMENT, MOCK_WEEKLY_SHOP]

export const MOCK_SUMMARY: BankMonthSummary = {
	month: MOCK_MONTH,
	totals: [
		{
			currency: 'EUR',
			incomeMinor: 210_000,
			expenseMinor: 1_250,
			netMinor: 208_750,
		},
	],
}

export const NO_SUBSCRIPTIONS: BankSubscriptionOverview = {
	subscriptions: [],
	monthlyCost: [],
}

export function emptySummary(month: Month): BankMonthSummary {
	return {
		month,
		totals: [{ currency: 'EUR', incomeMinor: 0, expenseMinor: 0, netMinor: 0 }],
	}
}

type RouteOptions = {
	method?: string
	status?: number
	/** Only answers a request for this `?month=`. */
	month?: Month
}

function isFor(route: Route, { method = 'GET', month }: RouteOptions) {
	const request = route.request()
	const requestMonth = new URL(request.url()).searchParams.get('month')
	return request.method() === method && (!month || requestMonth === month)
}

function answer(route: Route, body: unknown, status: number) {
	// A 204 has no body, so no JSON content type either.
	if (body === undefined) return route.fulfill({ status })
	return route.fulfill({
		status,
		contentType: 'application/json',
		body: JSON.stringify(body),
	})
}

/** Answers `pattern` with `body`; other methods and months fall through. */
export async function mockBankResponse(
	page: Page,
	pattern: string,
	body: unknown,
	options: RouteOptions = {},
) {
	await page.route(pattern, (route) =>
		isFor(route, options)
			? answer(route, body, options.status ?? 200)
			: route.fallback(),
	)
}

/** Like `mockBankResponse`, but every matching request waits until `release()`. */
export async function holdBankResponse(
	page: Page,
	pattern: string,
	body: unknown,
	options: RouteOptions = {},
) {
	let release!: () => void
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	await page.route(pattern, async (route) => {
		if (!isFor(route, options)) return route.fallback()
		await released
		return answer(route, body, options.status ?? 200)
	})
	return { release: () => release() }
}

/** The reads the page makes on load. */
export async function mockHomeBank(
	page: Page,
	{
		accounts = MOCK_ACCOUNTS,
		categories = MOCK_CATEGORIES,
		transactions = MOCK_TRANSACTIONS,
		summary = MOCK_SUMMARY,
		telegram = MOCK_TELEGRAM_OFF,
		subscriptions = NO_SUBSCRIPTIONS,
	}: {
		accounts?: BankAccount[]
		categories?: BankCategory[]
		transactions?: BankTransaction[]
		summary?: BankMonthSummary
		telegram?: HomeBankTelegramStatus
		subscriptions?: BankSubscriptionOverview
	} = {},
) {
	await mockBankResponse(page, API_BANK_ACCOUNTS, accounts)
	await mockBankResponse(page, API_BANK_CATEGORIES, categories)
	await mockBankResponse(page, API_BANK_TRANSACTIONS_OF_MONTH, transactions)
	await mockBankResponse(page, API_BANK_SUMMARY, summary)
	await mockBankResponse(page, API_BANK_TELEGRAM, telegram)
	await mockBankResponse(page, API_BANK_SUBSCRIPTIONS, subscriptions)
}

/** A blocked visit lands on dashboard home, so its charts need mocks too. */
export async function mockHomeBankNavigation(page: Page) {
	await mockTimeTrackerWeekly(page)
	await mockWorkoutProgress(page)
	await mockHomeBank(page)
}

export async function enableHomeBank(page: Page) {
	await mockFeatureFlags(page, ['home-bank'])
}
