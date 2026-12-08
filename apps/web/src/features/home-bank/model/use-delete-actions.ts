import { ERRORS } from './error-messages'
import {
	useDeleteAccount,
	useDeleteTransaction,
} from './use-home-bank-mutations'

/** Deletes confirmed on the page; one line shows why the latest one failed. */
export function useDeleteActions() {
	const deleteAccount = useDeleteAccount()
	const deleteTransaction = useDeleteTransaction()

	function clearErrors() {
		deleteAccount.reset()
		deleteTransaction.reset()
	}

	function error(): string | null {
		const account = deleteAccount.error
		if (account)
			return account.status === 404 || account.status === 409
				? account.value.message
				: ERRORS.deleteAccount
		const transaction = deleteTransaction.error
		if (transaction)
			return transaction.status === 404
				? transaction.value.message
				: ERRORS.deleteTransaction
		return null
	}

	return {
		deleteAccount: (id: string) => {
			clearErrors()
			deleteAccount.mutate(id)
		},
		deleteTransaction: (id: string) => {
			clearErrors()
			deleteTransaction.mutate(id)
		},
		error: error(),
	}
}

export type DeleteActions = ReturnType<typeof useDeleteActions>
