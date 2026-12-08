import type { BankAccount } from '@my-time/contracts'
import { toast } from '@/shared/ui/toaster'
import { ERRORS } from '../../../model/error-messages'
import { useDeleteAccount } from '../../../model/use-home-bank-mutations'

/** Deletes an account once confirmed; why it couldn't (it has entries) shows in a toast. */
export function useAccountDelete() {
	const deleteAccount = useDeleteAccount()

	return (account: BankAccount) =>
		deleteAccount.mutate(account.id, {
			onSuccess: () => toast(`Deleted ${account.name}`),
			onError: (error) =>
				toast.error(
					error.status === 404 || error.status === 409
						? error.value.message
						: ERRORS.deleteAccount,
				),
		})
}
