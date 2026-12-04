import { ERRORS } from './error-messages'
import {
	useCancelSubscription,
	useDeleteSubscription,
} from './use-home-bank-subscriptions'

/** Cancel and delete from the list; one line shows why the latest one failed. */
export function useSubscriptionActions() {
	const cancelSubscription = useCancelSubscription()
	const deleteSubscription = useDeleteSubscription()

	function clearErrors() {
		cancelSubscription.reset()
		deleteSubscription.reset()
	}

	function error(): string | null {
		const cancel = cancelSubscription.error
		if (cancel)
			return cancel.status === 404
				? cancel.value.message
				: ERRORS.cancelSubscription
		const remove = deleteSubscription.error
		if (remove)
			return remove.status === 404
				? remove.value.message
				: ERRORS.deleteSubscription
		return null
	}

	function pendingId(): string | null {
		if (cancelSubscription.isPending) return cancelSubscription.variables
		if (deleteSubscription.isPending) return deleteSubscription.variables
		return null
	}

	return {
		cancel: (id: string) => {
			clearErrors()
			cancelSubscription.mutate(id)
		},
		remove: (id: string) => {
			clearErrors()
			deleteSubscription.mutate(id)
		},
		/** The id being cancelled or deleted, to show it busy. */
		pendingId: pendingId(),
		error: error(),
		clearErrors,
	}
}
