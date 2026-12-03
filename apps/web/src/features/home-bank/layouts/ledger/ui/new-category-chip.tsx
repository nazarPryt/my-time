import type { BankCategory, BankTransactionKind } from '@my-time/contracts'
import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { useNewCategory } from '../../../model/use-new-category'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { Chip } from './chip'

type Props = {
	kind: BankTransactionKind
	onCreated: (category: BankCategory) => void
}

function NewCategoryInput({
	kind,
	onCreated,
	onCancel,
}: Props & { onCancel: () => void }) {
	const { name, setName, save, saving, error } = useNewCategory(kind, onCreated)

	return (
		<div className="flex w-full flex-col gap-1">
			<div className="flex items-center gap-1.5">
				<input
					data-testid={T.newCategoryName}
					aria-label="New category name"
					placeholder="New category"
					autoComplete="off"
					// biome-ignore lint/a11y/noAutofocus: the user just asked for this field
					autoFocus
					value={name}
					onChange={(event) => setName(event.target.value)}
					onKeyDown={(event) => {
						// Enter would save the whole entry.
						if (event.key === 'Enter') {
							event.preventDefault()
							save()
						}
						if (event.key === 'Escape') {
							event.stopPropagation()
							onCancel()
						}
					}}
					className="h-8 min-w-0 flex-1 rounded-full border border-dashed border-input bg-transparent px-3 text-[13px] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
				/>
				<Button
					type="button"
					size="sm"
					variant="secondary"
					isLoading={saving}
					onClick={save}
				>
					Add
				</Button>
				<Button
					type="button"
					size="icon-sm"
					variant="ghost"
					aria-label="Cancel new category"
					onClick={onCancel}
				>
					<X />
				</Button>
			</div>
			{error && (
				<p
					data-testid={T.newCategoryError}
					className="text-xs text-destructive"
				>
					{error}
				</p>
			)}
		</div>
	)
}

/** The dashed "+ New" chip; it turns into a name field. */
export function NewCategoryChip({ kind, onCreated }: Props) {
	const [open, setOpen] = useState(false)

	if (open) {
		return (
			<NewCategoryInput
				kind={kind}
				onCreated={(category) => {
					setOpen(false)
					onCreated(category)
				}}
				onCancel={() => setOpen(false)}
			/>
		)
	}

	return (
		<Chip
			data-testid={T.newCategory}
			onClick={() => setOpen(true)}
			className="border-dashed text-muted-foreground"
		>
			<Plus className="size-3.5" />
			New
		</Chip>
	)
}
