import { zodResolver } from '@hookform/resolvers/zod'
import {
	type SetPracticeNumberRequest,
	SetPracticeNumberRequestSchema,
} from '@my-time/contracts'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

type Options = {
	defaultValue: string
	onSave: (practiceNumber: string) => void
}

export function usePracticeNumberForm({ defaultValue, onSave }: Options) {
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<SetPracticeNumberRequest>({
		resolver: zodResolver(SetPracticeNumberRequestSchema),
		defaultValues: { practiceNumber: defaultValue },
	})

	const [pendingValue, setPendingValue] = useState<string | null>(null)

	function handleFormSubmit({ practiceNumber }: SetPracticeNumberRequest) {
		if (practiceNumber === defaultValue) return

		if (defaultValue) {
			setPendingValue(practiceNumber)
			return
		}
		onSave(practiceNumber)
	}

	function confirmOverride() {
		if (pendingValue === null) return
		onSave(pendingValue)
		setPendingValue(null)
	}

	function handleConfirmationOpenChange(open: boolean) {
		if (!open) setPendingValue(null)
	}

	useEffect(() => {
		reset({ practiceNumber: defaultValue })
	}, [defaultValue, reset])

	return {
		register,
		errors,
		onSubmit: handleSubmit(handleFormSubmit),
		pendingValue,
		confirmOverride,
		handleConfirmationOpenChange,
	}
}
