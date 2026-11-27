import { zodResolver } from '@hookform/resolvers/zod'
import {
	BankAccountNameSchema,
	type CreateBankAccountRequest,
	CurrencySchema,
	DEFAULT_CURRENCY,
	parseAmountToMinor,
} from '@my-time/contracts'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { ActionResult } from './store'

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

export function useAccountForm(
	onSave: (input: CreateBankAccountRequest) => Promise<ActionResult>,
) {
	const form = useForm<AccountFormValues>({
		resolver: zodResolver(AccountFormSchema),
		defaultValues: { name: '', currency: DEFAULT_CURRENCY, openingBalance: '' },
	})
	const [error, setError] = useState<string | null>(null)

	const onSubmit = form.handleSubmit(async (values) => {
		setError(null)
		const result = await onSave({
			name: values.name,
			currency: values.currency,
			openingBalanceMinor: parseAmountToMinor(values.openingBalance) ?? 0,
		})
		if (!result.ok) setError(result.error)
	})

	return {
		form,
		onSubmit,
		error,
		submitting: form.formState.isSubmitting,
	}
}
