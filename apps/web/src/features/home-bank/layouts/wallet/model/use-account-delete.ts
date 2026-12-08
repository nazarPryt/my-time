import type { BankAccount } from '@my-time/contracts'
import { useState } from 'react'
import { toast } from '@/shared/ui/toaster'
import { ERRORS } from '../../../model/error-messages'
import { useDeleteAccount } from '../../../model/use-home-bank-mutations'

/**
 * Deleting the selected account, after a confirmation. Lives on the page,
 * not the panel: the panel goes away with the account. The API refuses an
 * account that has transactions; its message shows next to the button.
 */
export function useAccountDelete() {
	const deleteAccount = useDeleteAccount()

	const [confirming, setConfirming] = useState<BankAccount | null>(null)

	const { error } = deleteAccount

	function message(): string | null {
		if (!error) return null
		if (error.status === 404 || error.status === 409) return error.value.message
		return ERRORS.deleteAccount
	}

	function confirm() {
		if (!confirming) return
		const { id, name } = confirming
		setConfirming(null)
		deleteAccount.mutate(id, { onSuccess: () => toast(`Deleted ${name}`) })
	}

	return {
		/** The account waiting for "Delete" in the confirmation. */
		confirming,
		ask: (account: BankAccount) => {
			deleteAccount.reset()
			setConfirming(account)
		},
		cancel: () => setConfirming(null),
		confirm,
		/** Clears the last refusal, e.g. when another card is chosen. */
		reset: () => deleteAccount.reset(),
		/** Which account the error is about, so another account's panel hides it. */
		errorFor: deleteAccount.variables ?? null,
		error: message(),
		pending: deleteAccount.isPending,
	}
}

export type AccountDelete = ReturnType<typeof useAccountDelete>
