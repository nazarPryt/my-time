import type { Month } from '@my-time/contracts'
import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { homeBankKeys } from './keys'

const bank = api['home-bank']

async function fetchMonth(month: Month) {
	const [transactions, summary] = await Promise.all([
		bank.transactions.get({ query: { month } }),
		bank.summary.get({ query: { month } }),
	])
	if (transactions.error) return transactions
	if (summary.error) return summary
	return {
		data: { transactions: transactions.data, summary: summary.data },
		error: null,
	}
}

export const homeBankQueries = {
	accounts: () =>
		apiQueryOptions({
			queryKey: homeBankKeys.accounts,
			request: () => bank.accounts.get(),
		}),
	categories: () =>
		apiQueryOptions({
			queryKey: homeBankKeys.categories,
			request: () => bank.categories.get(),
		}),
	telegram: () =>
		apiQueryOptions({
			queryKey: homeBankKeys.telegram,
			request: () => bank.telegram.get(),
		}),
	subscriptions: () =>
		apiQueryOptions({
			queryKey: homeBankKeys.subscriptions,
			request: () => bank.subscriptions.get(),
		}),
	month: (month: Month) =>
		apiQueryOptions({
			queryKey: homeBankKeys.month(month),
			request: () => fetchMonth(month),
		}),
}
