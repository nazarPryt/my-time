import { zodResolver } from '@hookform/resolvers/zod'
import {
	BankAccountNameSchema,
	type CreateBankAccountRequest,
	CurrencySchema,
	DEFAULT_CURRENCY,
	parseAmountToMinor,
} from '@my-time/contracts'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ERRORS } from './error-messages'
import { useCreateAccount } from './use-home-bank-mutations'

const AccountFormSchema = z.object({
	name: BankAccountNameSchema,
	currency: CurrencySchema,
	// Empty means 0; a minus is fine for an overdrawn card.
	openingBalance: z
		.string()
		.refine(
			(value) => value.trim() === '' || parseAmountToMinor(value) !== null,
			'Enter an amount like 250.00',
		),
})
type AccountFormValues = z.infer<typeof AccountFormSchema>

/** Creates an account; `onCreated` runs once it shows in the balances. */
export function useAccountForm(onCreated?: () => void) {
	const createAccount = useCreateAccount()
	const form = useForm<AccountFormValues>({
		resolver: zodResolver(AccountFormSchema),
		defaultValues: { name: '', currency: DEFAULT_CURRENCY, openingBalance: '' },
	})

	const onSubmit = form.handleSubmit((values) => {
		const input: CreateBankAccountRequest = {
			name: values.name,
			currency: values.currency,
			openingBalanceMinor: parseAmountToMinor(values.openingBalance) ?? 0,
		}
		createAccount.mutate(input, { onSuccess: onCreated })
	})

	const { error } = createAccount

	return {
		form,
		onSubmit,
		error:
			error &&
			(error.status === 409 ? error.value.message : ERRORS.saveAccount),
		submitting: createAccount.isPending,
	}
}
