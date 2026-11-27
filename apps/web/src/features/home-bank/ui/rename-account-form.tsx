import type { BankAccount } from '@my-time/contracts'
import { Button } from '@/shared/ui/button'
import {
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { useHomeBankActions } from '../model/store'
import { useRenameAccountForm } from '../model/use-rename-account-form'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.accountForm

export function RenameAccountForm({
	account,
	onDone,
}: {
	account: BankAccount
	onDone: () => void
}) {
	const { renameAccount } = useHomeBankActions()
	const { form, onSubmit, error, submitting } = useRenameAccountForm(
		account.name,
		async (name) => {
			const result = await renameAccount(account.id, name)
			if (result.ok) onDone()
			return result
		},
	)
	const nameError = form.formState.errors.name

	return (
		<>
			<DialogHeader>
				<DialogTitle>Rename account</DialogTitle>
				<DialogDescription>
					The balance and the transactions stay as they are.
				</DialogDescription>
			</DialogHeader>
			<form onSubmit={onSubmit} className="space-y-4" noValidate>
				<Field data-invalid={!!nameError}>
					<FieldLabel htmlFor="bank-account-rename">Name</FieldLabel>
					<Input
						id="bank-account-rename"
						data-testid={T.name}
						autoComplete="off"
						aria-invalid={!!nameError}
						{...form.register('name')}
					/>
					<FieldError errors={[nameError]} />
				</Field>
				{error && (
					<p data-testid={T.error} className="text-sm text-destructive">
						{error}
					</p>
				)}
				<Button
					type="submit"
					data-testid={T.submit}
					isLoading={submitting}
					className="w-full sm:w-auto"
				>
					Save
				</Button>
			</form>
		</>
	)
}
