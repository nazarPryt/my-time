import type { BankCategory, BankTransactionKind } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { categoryStyle } from '../../../lib/category-style'
import { NewCategoryField } from '../../../ui/new-category-field'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { Chip } from './chip'

interface Props {
	kind: BankTransactionKind
	categories: readonly BankCategory[]
	value: string
	error: string | undefined
	onChange: (category: BankCategory) => void
}

/** The kind's categories as chips, and "+ New" to make one. */
export function CategoryChips({
	kind,
	categories,
	value,
	error,
	onChange,
}: Props) {
	const [adding, setAdding] = useState(false)

	return (
		<div className="space-y-2">
			<fieldset className="flex flex-wrap gap-1.5">
				<legend className="sr-only">Category</legend>
				{categories.map((category) => (
					<Chip
						key={category.id}
						data-testid={C.category(category.id)}
						selected={category.id === value}
						dot={categoryStyle(category).color}
						onClick={() => onChange(category)}
					>
						{category.name}
					</Chip>
				))}
				{!adding && (
					<Chip
						dashed
						data-testid={C.newCategory}
						onClick={() => setAdding(true)}
					>
						<Plus className="size-3" />
						New
					</Chip>
				)}
			</fieldset>
			{adding && (
				<NewCategoryField
					kind={kind}
					onCreated={(category) => {
						onChange(category)
						setAdding(false)
					}}
					onCancel={() => setAdding(false)}
				/>
			)}
			{error && (
				<p data-testid={C.categoryError} className="text-xs text-destructive">
					{error}
				</p>
			)}
		</div>
	)
}
