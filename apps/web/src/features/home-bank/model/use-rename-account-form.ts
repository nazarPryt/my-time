import { zodResolver } from '@hookform/resolvers/zod'
import {
	type BankAccount,
	type UpdateBankAccountRequest,
	UpdateBankAccountRequestSchema,
} from '@my-time/contracts'
import { useForm } from 'react-hook-form'
import { ERRORS } from './error-messages'
import { useRenameAccount } from './use-home-bank-mutations'

export function useRenameAccountForm(account: BankAccount, onDone: () => void) {
	const renameAccount = useRenameAccount()
	const form = useForm<UpdateBankAccountRequest>({
		resolver: zodResolver(UpdateBankAccountRequestSchema),
		defaultValues: { name: account.name },
	})

	const onSubmit = form.handleSubmit(({ name }) => {
		renameAccount.mutate({ id: account.id, name }, { onSuccess: onDone })
	})

	const { error } = renameAccount

	return {
		form,
		onSubmit,
		error:
			error &&
			(error.status === 404 || error.status === 409
				? error.value.message
				: ERRORS.saveAccount),
		submitting: renameAccount.isPending,
	}
}
