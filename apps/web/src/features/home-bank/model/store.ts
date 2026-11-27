import type {
	BankAccount,
	BankCategory,
	BankMonthSummary,
	BankTransaction,
	CreateBankAccountRequest,
	CreateBankCategoryRequest,
	CreateBankTransactionRequest,
	Month,
} from '@my-time/contracts'
import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import {
	createAccount,
	createCategory,
	createTransaction,
	deleteAccount,
	deleteTransaction,
	fetchAccounts,
	fetchCategories,
	fetchSummary,
	fetchTransactions,
	renameAccount,
	updateTransaction,
} from '../api/api'
import { apiErrorMessage } from '../lib/api-error'
import { currentMonth } from '../lib/month'

export type ActionResult = { ok: true } | { ok: false; error: string }

const ERRORS = {
	load: 'Could not load Home Bank. Try again in a moment.',
	month: 'Could not load this month. Try again.',
	balances: 'Could not update the balances. Reload the page.',
	saveAccount: 'Could not save the account. Try again.',
	deleteAccount: 'Could not delete the account. Try again.',
	saveCategory: 'Could not add the category. Try again.',
	saveTransaction: 'Could not save the transaction. Try again.',
	deleteTransaction: 'Could not delete the transaction. Try again.',
} as const

interface HomeBankState {
	month: Month
	accounts: BankAccount[]
	categories: BankCategory[]
	transactions: BankTransaction[]
	summary: BankMonthSummary | null
	loading: boolean
	loadingMonth: boolean
	error: string | null
	actionError: string | null
	load: () => Promise<void>
	showMonth: (month: Month) => Promise<void>
	createAccount: (input: CreateBankAccountRequest) => Promise<ActionResult>
	renameAccount: (id: string, name: string) => Promise<ActionResult>
	deleteAccount: (id: string) => Promise<void>
	createCategory: (
		input: CreateBankCategoryRequest,
	) => Promise<
		{ ok: true; category: BankCategory } | { ok: false; error: string }
	>
	saveTransaction: (
		id: string | null,
		input: CreateBankTransactionRequest,
	) => Promise<ActionResult>
	deleteTransaction: (id: string) => Promise<void>
}

// Each month load gets a number; a response for an older one is dropped.
let monthRequest = 0

async function fetchMonth(month: Month) {
	const [transactions, summary] = await Promise.all([
		fetchTransactions(month),
		fetchSummary(month),
	])
	if (!transactions.data || !summary.data) return null
	return { transactions: transactions.data, summary: summary.data }
}

export const useHomeBankStore = create<HomeBankState>((set, get) => {
	async function loadMonth(month: Month) {
		const request = ++monthRequest
		const monthData = await fetchMonth(month)
		if (request !== monthRequest) return
		set(
			monthData
				? { loadingMonth: false, ...monthData }
				: { loadingMonth: false, error: ERRORS.month },
		)
	}

	/** Balances and the shown month, after anything changed. */
	async function refresh() {
		set({ error: null })
		const [accounts] = await Promise.all([
			fetchAccounts(),
			loadMonth(get().month),
		])
		set(
			accounts.data ? { accounts: accounts.data } : { error: ERRORS.balances },
		)
	}

	async function reloadCategories() {
		const { data } = await fetchCategories()
		if (data) set({ categories: data })
	}

	return {
		month: currentMonth(),
		accounts: [],
		categories: [],
		transactions: [],
		summary: null,
		loading: true,
		loadingMonth: false,
		error: null,
		actionError: null,

		load: async () => {
			const month = currentMonth()
			const request = ++monthRequest
			set({
				loading: true,
				loadingMonth: false,
				error: null,
				actionError: null,
				month,
			})
			const [accounts, categories, monthData] = await Promise.all([
				fetchAccounts(),
				fetchCategories(),
				fetchMonth(month),
			])
			if (request !== monthRequest) return
			if (!accounts.data || !categories.data || !monthData) {
				// Drop what an earlier visit loaded, so the page shows the error, not stale data.
				set({ loading: false, error: ERRORS.load, accounts: [] })
				return
			}
			set({
				loading: false,
				accounts: accounts.data,
				categories: categories.data,
				...monthData,
			})
		},

		showMonth: async (month) => {
			set({ month, loadingMonth: true, error: null })
			await loadMonth(month)
		},

		createAccount: async (input) => {
			const { data, error } = await createAccount(input)
			if (!data)
				return { ok: false, error: apiErrorMessage(error, ERRORS.saveAccount) }
			// The first account also brings the starter categories.
			await Promise.all([refresh(), reloadCategories()])
			return { ok: true }
		},

		renameAccount: async (id, name) => {
			const { data, error } = await renameAccount(id, name)
			if (!data)
				return { ok: false, error: apiErrorMessage(error, ERRORS.saveAccount) }
			set({
				accounts: get().accounts.map((account) =>
					account.id === id ? data : account,
				),
			})
			return { ok: true }
		},

		deleteAccount: async (id) => {
			set({ actionError: null })
			const { error } = await deleteAccount(id)
			if (error) {
				set({ actionError: apiErrorMessage(error, ERRORS.deleteAccount) })
				return
			}
			await refresh()
		},

		createCategory: async (input) => {
			const { data, error } = await createCategory(input)
			if (!data)
				return { ok: false, error: apiErrorMessage(error, ERRORS.saveCategory) }
			set({ categories: [...get().categories, data] })
			return { ok: true, category: data }
		},

		saveTransaction: async (id, input) => {
			const { data, error } = id
				? await updateTransaction(id, input)
				: await createTransaction(input)
			if (!data)
				return {
					ok: false,
					error: apiErrorMessage(error, ERRORS.saveTransaction),
				}
			await refresh()
			return { ok: true }
		},

		deleteTransaction: async (id) => {
			set({ actionError: null })
			const { error } = await deleteTransaction(id)
			if (error) {
				set({ actionError: apiErrorMessage(error, ERRORS.deleteTransaction) })
				return
			}
			await refresh()
		},
	}
})

export const useHomeBankState = () =>
	useHomeBankStore(
		useShallow((s) => ({
			month: s.month,
			accounts: s.accounts,
			categories: s.categories,
			transactions: s.transactions,
			summary: s.summary,
			loading: s.loading,
			loadingMonth: s.loadingMonth,
			error: s.error,
			actionError: s.actionError,
		})),
	)

export const useHomeBankActions = () =>
	useHomeBankStore(
		useShallow((s) => ({
			load: s.load,
			showMonth: s.showMonth,
			createAccount: s.createAccount,
			renameAccount: s.renameAccount,
			deleteAccount: s.deleteAccount,
			createCategory: s.createCategory,
			saveTransaction: s.saveTransaction,
			deleteTransaction: s.deleteTransaction,
		})),
	)
