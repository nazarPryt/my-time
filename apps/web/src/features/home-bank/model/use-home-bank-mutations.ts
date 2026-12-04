import {
	type QueryClient,
	useMutation,
	useQueryClient,
} from '@tanstack/react-query'
import { homeBankKeys } from '../api/keys'
import { homeBankMutations } from '../api/mutations'
import { homeBankQueries } from '../api/queries'

/** Balances and month totals changed; `onSuccess` returns this, so the mutation stays pending until they're on screen. */
export function invalidateMoney(queryClient: QueryClient) {
	// Months off screen are dropped, not refetched: going back loads them fresh, and a save never waits for them.
	queryClient.removeQueries({
		queryKey: homeBankKeys.allMonths,
		type: 'inactive',
	})
	return Promise.all([
		queryClient.invalidateQueries({ queryKey: homeBankKeys.accounts }),
		queryClient.invalidateQueries({ queryKey: homeBankKeys.allMonths }),
	])
}

export function useCreateAccount() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.createAccount,
		onSuccess: () =>
			Promise.all([
				// Totals list one row per account currency.
				invalidateMoney(queryClient),
				// The first account also brings the starter categories.
				queryClient.invalidateQueries({ queryKey: homeBankKeys.categories }),
			]),
	})
}

export function useRenameAccount() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.renameAccount,
		// The response is the renamed account, so no refetch is needed.
		onSuccess: (renamed) => {
			queryClient.setQueryData(
				homeBankQueries.accounts().queryKey,
				(accounts) =>
					accounts?.map((account) =>
						account.id === renamed.id ? renamed : account,
					),
			)
		},
	})
}

export function useDeleteAccount() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.deleteAccount,
		onSuccess: () => invalidateMoney(queryClient),
	})
}

export function useCreateCategory() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.createCategory,
		onSuccess: (category) => {
			queryClient.setQueryData(
				homeBankQueries.categories().queryKey,
				(categories) => categories && [...categories, category],
			)
		},
	})
}

export function useSaveTransaction() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.saveTransaction,
		onSuccess: () => invalidateMoney(queryClient),
	})
}

export function useDeleteTransaction() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.deleteTransaction,
		onSuccess: () => invalidateMoney(queryClient),
	})
}
