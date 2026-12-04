import {
	type QueryClient,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'
import { homeBankKeys } from '../api/keys'
import { homeBankMutations } from '../api/mutations'
import { homeBankQueries } from '../api/queries'
import { invalidateMoney } from './use-home-bank-mutations'

/**
 * Subscriptions load on their own query, never part of `useHomeBank`'s
 * loading state, so they don't slow down the page's first paint.
 */
export function useHomeBankSubscriptions() {
	return useQuery(homeBankQueries.subscriptions())
}

export type SubscriptionsStatus = 'loading' | 'error' | 'ready'

/** What the dialog needs: subscriptions plus the accounts and categories the form picks from. */
export function useSubscriptionsDialogData() {
	const subscriptions = useHomeBankSubscriptions()
	const accounts = useQuery(homeBankQueries.accounts())
	const categories = useQuery(homeBankQueries.categories())

	function status(): SubscriptionsStatus {
		if (
			subscriptions.isLoadingError ||
			accounts.isLoadingError ||
			categories.isLoadingError
		)
			return 'error'
		if (subscriptions.isPending || accounts.isPending || categories.isPending)
			return 'loading'
		return 'ready'
	}

	function retry() {
		void subscriptions.refetch()
		void accounts.refetch()
		void categories.refetch()
	}

	return {
		status: status(),
		retrying: subscriptions.isFetching,
		retry,
		subscriptions: subscriptions.data?.subscriptions ?? [],
		monthlyCost: subscriptions.data?.monthlyCost ?? [],
		accounts: accounts.data ?? [],
		categories: categories.data ?? [],
	}
}

export type SubscriptionsDialogData = ReturnType<
	typeof useSubscriptionsDialogData
>

/** A save, cancel or delete may record a charge due today: refresh balances and months too. */
function afterSubscriptionChange(queryClient: QueryClient) {
	return Promise.all([
		queryClient.invalidateQueries({ queryKey: homeBankKeys.subscriptions }),
		invalidateMoney(queryClient),
	])
}

export function useSaveSubscription() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.saveSubscription,
		onSuccess: () => afterSubscriptionChange(queryClient),
	})
}

export function useCancelSubscription() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.cancelSubscription,
		onSuccess: () => afterSubscriptionChange(queryClient),
	})
}

export function useDeleteSubscription() {
	const queryClient = useQueryClient()

	return useMutation({
		...homeBankMutations.deleteSubscription,
		onSuccess: () => afterSubscriptionChange(queryClient),
	})
}
