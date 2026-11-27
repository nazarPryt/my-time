import type {
	CreateBankAccountRequest,
	CreateBankCategoryRequest,
	CreateBankTransactionRequest,
	Month,
	UpdateBankTransactionRequest,
} from '@my-time/contracts'
import { api } from '@/shared/lib/api'

const bank = api['home-bank']

export async function fetchAccounts() {
	return bank.accounts.get()
}

export async function createAccount(body: CreateBankAccountRequest) {
	return bank.accounts.post(body)
}

export async function renameAccount(id: string, name: string) {
	return bank.accounts({ id }).patch({ name })
}

export async function deleteAccount(id: string) {
	return bank.accounts({ id }).delete()
}

export async function fetchCategories() {
	return bank.categories.get()
}

export async function createCategory(body: CreateBankCategoryRequest) {
	return bank.categories.post(body)
}

export async function fetchTransactions(month: Month) {
	return bank.transactions.get({ query: { month } })
}

export async function createTransaction(body: CreateBankTransactionRequest) {
	return bank.transactions.post(body)
}

export async function updateTransaction(
	id: string,
	body: UpdateBankTransactionRequest,
) {
	return bank.transactions({ id }).patch(body)
}

export async function deleteTransaction(id: string) {
	return bank.transactions({ id }).delete()
}

export async function fetchSummary(month: Month) {
	return bank.summary.get({ query: { month } })
}
