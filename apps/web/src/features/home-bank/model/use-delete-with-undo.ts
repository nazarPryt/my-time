import type { BankTransaction } from '@my-time/contracts'
import { toast } from '@/shared/ui/toaster'
import { ERRORS } from './error-messages'
import {
	useDeleteTransaction,
	useSaveTransaction,
} from './use-home-bank-mutations'

/**
 * Deletes at once and shows "Deleted … · Undo" instead of asking first.
 * Undo saves the same entry again (as a new one, added from the web).
 */
export function useDeleteWithUndo() {
	const deleteTransaction = useDeleteTransaction()
	const saveTransaction = useSaveTransaction()

	function restore(transaction: BankTransaction) {
		const body = {
			kind: transaction.kind,
			amountMinor: transaction.amountMinor,
			categoryId: transaction.categoryId,
			accountId: transaction.accountId,
			occurredOn: transaction.occurredOn,
			note: transaction.note,
		}
		saveTransaction.mutate(
			{ id: null, body },
			{ onError: () => toast.error(ERRORS.saveTransaction) },
		)
	}

	return {
		/** `what` names it in the message, like "Groceries −€38.40". */
		remove: (transaction: BankTransaction, what: string) => {
			deleteTransaction.mutate(transaction.id, {
				onSuccess: () =>
					toast(`Deleted ${what}`, {
						action: { label: 'Undo', onClick: () => restore(transaction) },
					}),
				onError: (error) =>
					toast.error(
						error.status === 404
							? error.value.message
							: ERRORS.deleteTransaction,
					),
			})
		},
		/** True while a delete or an undo is on its way. */
		pending: deleteTransaction.isPending || saveTransaction.isPending,
	}
}

export type DeleteWithUndo = ReturnType<typeof useDeleteWithUndo>
