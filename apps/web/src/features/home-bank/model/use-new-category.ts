import {
	type BankCategory,
	BankCategoryNameSchema,
	type BankTransactionKind,
} from '@my-time/contracts'
import { useState } from 'react'
import { ERRORS } from './error-messages'
import { useCreateCategory } from './use-home-bank-mutations'

/** The inline "new category" field: checks the name, saves it, hands back the new category. */
export function useNewCategory(
	kind: BankTransactionKind,
	onCreated: (category: BankCategory) => void,
) {
	const createCategory = useCreateCategory()
	const [name, setName] = useState('')
	const [invalid, setInvalid] = useState<string | null>(null)

	function save() {
		const parsed = BankCategoryNameSchema.safeParse(name)
		if (!parsed.success) {
			setInvalid(parsed.error.issues[0]?.message ?? 'Enter a name')
			return
		}
		setInvalid(null)
		createCategory.mutate({ name: parsed.data, kind }, { onSuccess: onCreated })
	}

	const { error } = createCategory
	return {
		name,
		setName,
		save,
		saving: createCategory.isPending,
		error:
			invalid ??
			(error &&
				(error.status === 409 ? error.value.message : ERRORS.saveCategory)),
	}
}
