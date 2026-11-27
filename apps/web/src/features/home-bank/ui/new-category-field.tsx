import { BankCategoryNameSchema } from '@my-time/contracts'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import type { ActionResult } from '../model/store'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.transactionForm

type Props = {
	onAdd: (name: string) => Promise<ActionResult>
	onDone: () => void
}

/** Inline "add a category" row inside the transaction form (not a nested form). */
export function NewCategoryField({ onAdd, onDone }: Props) {
	const [name, setName] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [saving, setSaving] = useState(false)

	async function save() {
		const parsed = BankCategoryNameSchema.safeParse(name)
		if (!parsed.success) {
			setError(parsed.error.issues[0]?.message ?? 'Enter a name')
			return
		}
		setSaving(true)
		setError(null)
		const result = await onAdd(parsed.data)
		setSaving(false)
		if (result.ok) onDone()
		else setError(result.error)
	}

	return (
		<div className="space-y-1.5">
			<div className="flex gap-2">
				<Input
					data-testid={T.newCategoryName}
					aria-label="New category name"
					placeholder="e.g. Pets"
					autoComplete="off"
					autoFocus
					value={name}
					onChange={(event) => setName(event.target.value)}
					onKeyDown={(event) => {
						// Enter would submit the whole transaction form.
						if (event.key === 'Enter') {
							event.preventDefault()
							void save()
						}
						if (event.key === 'Escape') {
							event.stopPropagation()
							onDone()
						}
					}}
				/>
				<Button
					type="button"
					variant="secondary"
					data-testid={T.newCategorySave}
					isLoading={saving}
					onClick={() => void save()}
				>
					Add
				</Button>
			</div>
			{error && (
				<p
					data-testid={T.newCategoryError}
					className="text-sm text-destructive"
				>
					{error}
				</p>
			)}
		</div>
	)
}
