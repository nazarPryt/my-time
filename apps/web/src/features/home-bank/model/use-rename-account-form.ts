import { zodResolver } from '@hookform/resolvers/zod'
import {
	type UpdateBankAccountRequest,
	UpdateBankAccountRequestSchema,
} from '@my-time/contracts'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import type { ActionResult } from './store'

export function useRenameAccountForm(
	currentName: string,
	onSave: (name: string) => Promise<ActionResult>,
) {
	const form = useForm<UpdateBankAccountRequest>({
		resolver: zodResolver(UpdateBankAccountRequestSchema),
		defaultValues: { name: currentName },
	})
	const [error, setError] = useState<string | null>(null)

	const onSubmit = form.handleSubmit(async ({ name }) => {
		setError(null)
		const result = await onSave(name)
		if (!result.ok) setError(result.error)
	})

	return {
		form,
		onSubmit,
		error,
		submitting: form.formState.isSubmitting,
	}
}
