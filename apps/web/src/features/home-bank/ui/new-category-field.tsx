import type { BankCategory, BankTransactionKind } from '@my-time/contracts'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { useNewCategory } from '../model/use-new-category'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.transactionForm

type Props = {
	kind: BankTransactionKind
	onCreated: (category: BankCategory) => void
	onCancel: () => void
}

/** Inline "add a category" row inside the transaction form (not a nested form). */
export function NewCategoryField({ kind, onCreated, onCancel }: Props) {
	const { name, setName, save, saving, error } = useNewCategory(kind, onCreated)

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
							save()
						}
						if (event.key === 'Escape') {
							event.stopPropagation()
							onCancel()
						}
					}}
				/>
				<Button
					type="button"
					variant="secondary"
					data-testid={T.newCategorySave}
					isLoading={saving}
					onClick={save}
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
