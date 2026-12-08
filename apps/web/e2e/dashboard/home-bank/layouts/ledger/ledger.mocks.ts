import type {
	BankAccount,
	BankCategory,
	BankMonthSummary,
	BankTransaction,
	CreateBankTransactionRequest,
	Month,
} from '@my-time/contracts'
import type { Page, Request } from '@playwright/test'
import { mockHomeBankLayout } from '../../../../support/user-settings.mocks'
import {
	API_BANK_ACCOUNTS,
	API_BANK_CATEGORIES,
	API_BANK_SUMMARY,
	API_BANK_TRANSACTION_BY_ID,
	API_BANK_TRANSACTIONS,
	API_BANK_TRANSACTIONS_OF_MONTH,
	enableHomeBank,
	MOCK_CARD,
	MOCK_CASH,
	MOCK_GROCERIES,
	MOCK_RESTAURANTS,
	MOCK_SALARY,
	mockBankResponse,
} from '../../home-bank.mocks'

export const LEDGER_HRYVNIA: BankAccount = {
	id: 'a3333333-3333-4333-8333-333333333333',
	name: 'Monobank',
	currency: 'UAH',
	openingBalanceMinor: 1_850_000,
	balanceMinor: 1_850_000,
	isDefault: false,
	createdAt: '2026-11-03T09:00:00.000Z',
}
export const LEDGER_ACCOUNTS = [MOCK_CARD, MOCK_CASH, LEDGER_HRYVNIA]

export const LEDGER_TRANSPORT: BankCategory = {
	id: 'c5555555-5555-4555-8555-555555555555',
	name: 'Transport',
	kind: 'expense',
}
export const LEDGER_BONUS: BankCategory = {
	id: 'c6666666-6666-4666-8666-666666666666',
	name: 'Bonus',
	kind: 'income',
}
export const LEDGER_CATEGORIES = [
	MOCK_SALARY,
	LEDGER_BONUS,
	MOCK_GROCERIES,
	MOCK_RESTAURANTS,
	LEDGER_TRANSPORT,
]

let sequence = 0
function transaction(
	occurredOn: string,
	fields: Partial<BankTransaction>,
): BankTransaction {
	sequence++
	return {
		id: `b0000000-0000-4000-8000-${String(sequence).padStart(12, '0')}`,
		accountId: MOCK_CARD.id,
		categoryId: MOCK_GROCERIES.id,
		kind: 'expense',
		amountMinor: 1_000,
		occurredOn,
		note: null,
		source: 'web',
		subscriptionId: null,
		createdAt: `${occurredOn}T${String(20 - (sequence % 10)).padStart(2, '0')}:00:00.000Z`,
		...fields,
	}
}

/** Newest first, as the API sends them; the first two are "Today". */
export const LEDGER_ESSELUNGA = transaction('2026-11-26', {
	amountMinor: 3_840,
	note: 'Esselunga',
	source: 'telegram',
})
export const LEDGER_BUS = transaction('2026-11-26', {
	accountId: MOCK_CASH.id,
	categoryId: LEDGER_TRANSPORT.id,
	amountMinor: 250,
	note: 'bus ticket',
})
export const LEDGER_PAYDAY = transaction('2026-11-25', {
	kind: 'income',
	categoryId: MOCK_SALARY.id,
	amountMinor: 245_000,
})
export const LEDGER_DINNER = transaction('2026-11-24', {
	categoryId: MOCK_RESTAURANTS.id,
	amountMinor: 6_200,
	note: 'dinner with Marta',
})
export const LEDGER_WEEKLY_SHOP = transaction('2026-11-21', {
	amountMinor: 4_520,
	note: 'weekly shop',
})
export const LEDGER_TRANSACTIONS = [
	LEDGER_ESSELUNGA,
	LEDGER_BUS,
	LEDGER_PAYDAY,
	LEDGER_DINNER,
	LEDGER_WEEKLY_SHOP,
]

function byNewest(a: BankTransaction, b: BankTransaction) {
	return (
		b.occurredOn.localeCompare(a.occurredOn) ||
		b.createdAt.localeCompare(a.createdAt)
	)
}

function summaryOf(
	month: Month,
	accounts: BankAccount[],
	transactions: BankTransaction[],
): BankMonthSummary {
	const currencies = [...new Set(accounts.map((a) => a.currency))]
	return {
		month,
		totals: currencies.map((currency) => {
			const rows = transactions.filter(
				(t) =>
					t.occurredOn.startsWith(month) &&
					accounts.find((a) => a.id === t.accountId)?.currency === currency,
			)
			const sum = (kind: string) =>
				rows
					.filter((t) => t.kind === kind)
					.reduce((total, t) => total + t.amountMinor, 0)
			const incomeMinor = sum('income')
			const expenseMinor = sum('expense')
			return {
				currency,
				incomeMinor,
				expenseMinor,
				netMinor: incomeMinor - expenseMinor,
			}
		}),
	}
}

function json(body: unknown, status = 200) {
	return { status, contentType: 'application/json', body: JSON.stringify(body) }
}

/**
 * Home Bank with transactions kept in memory: adds, edits and deletes change
 * what the next month read returns, like the real API. Every write is
 * recorded in `writes`.
 */
export async function mockLedgerBank(
	page: Page,
	{
		accounts = LEDGER_ACCOUNTS,
		categories = LEDGER_CATEGORIES,
		transactions = LEDGER_TRANSACTIONS,
	}: {
		accounts?: BankAccount[]
		categories?: BankCategory[]
		transactions?: BankTransaction[]
	} = {},
) {
	const rows = [...transactions]
	const writes: Request[] = []
	let created = 0

	await mockBankResponse(page, API_BANK_ACCOUNTS, accounts)
	await mockBankResponse(page, API_BANK_CATEGORIES, categories)
	await page.route(API_BANK_TRANSACTIONS_OF_MONTH, (route) => {
		const month = new URL(route.request().url()).searchParams.get('month')
		return route.fulfill(
			json(
				rows.filter((t) => t.occurredOn.startsWith(month ?? '')).sort(byNewest),
			),
		)
	})
	await page.route(API_BANK_SUMMARY, (route) => {
		const month = new URL(route.request().url()).searchParams.get('month') ?? ''
		return route.fulfill(json(summaryOf(month, accounts, rows)))
	})
	await page.route(API_BANK_TRANSACTIONS, (route) => {
		const request = route.request()
		if (request.method() !== 'POST') return route.fallback()
		writes.push(request)
		created++
		const body = request.postDataJSON() as CreateBankTransactionRequest
		const saved: BankTransaction = {
			id: `d0000000-0000-4000-8000-${String(created).padStart(12, '0')}`,
			note: null,
			...body,
			source: 'web',
			subscriptionId: null,
			createdAt: `2026-11-26T2${created % 10}:00:00.000Z`,
		}
		rows.push(saved)
		return route.fulfill(json(saved, 201))
	})
	await page.route(API_BANK_TRANSACTION_BY_ID, (route) => {
		const request = route.request()
		writes.push(request)
		const id = new URL(request.url()).pathname.split('/').pop()
		const index = rows.findIndex((t) => t.id === id)
		if (request.method() === 'DELETE') {
			rows.splice(index, 1)
			return route.fulfill({ status: 204 })
		}
		const patch = request.postDataJSON() as Partial<BankTransaction>
		const updated = { ...rows[index], ...patch } as BankTransaction
		rows[index] = updated
		return route.fulfill(json(updated))
	})

	return { writes, rows }
}

/** Home Bank switched on and opened in the Quick Ledger layout. */
export async function openLedgerMocks(
	page: Page,
	options?: Parameters<typeof mockLedgerBank>[1],
) {
	await enableHomeBank(page)
	await mockHomeBankLayout(page, 'ledger')
	return mockLedgerBank(page, options)
}
