import type { BankCategory, BankTransactionKind } from '@my-time/contracts'
import { CategoryIcon } from '../../../ui/category-icon'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { Chip } from './chip'
import { NewCategoryChip } from './new-category-chip'

type Props = {
	kind: BankTransactionKind
	categories: BankCategory[]
	selectedId: string | null
	onPick: (category: BankCategory) => void
}

export function CategoryChips({ kind, categories, selectedId, onPick }: Props) {
	return (
		<div className="flex flex-wrap gap-1.5">
			{categories.map((category) => (
				<Chip
					key={category.id}
					on={category.id === selectedId}
					data-testid={T.category(category.id)}
					onClick={() => onPick(category)}
					className="pl-1"
				>
					<CategoryIcon category={category} size={22} round />
					{category.name}
				</Chip>
			))}
			<NewCategoryChip kind={kind} onCreated={onPick} />
		</div>
	)
}
