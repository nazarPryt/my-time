import type { BankCategory, BankTransactionKind } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { CategoryIcon } from '../../../ui/category-icon'
import { NewCategoryField } from '../../../ui/new-category-field'
import { WALLET_TEST_IDS as W } from '../test-ids'

const TILE =
	'flex min-w-0 flex-col items-center gap-1.5 rounded-xl border border-transparent px-0.5 py-1.5 text-[10.5px] text-muted-foreground transition-colors outline-none hover:bg-white/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/50 md:px-1 md:pt-2.5 md:pb-2 md:text-[11.5px]'

const NEW_TILE_COLOR = 'oklch(0.7 0.02 260)'

type Props = {
	kind: BankTransactionKind
	categories: BankCategory[]
	value: string | null
	onChange: (category: BankCategory) => void
}

/** The kind's categories as icon tiles, plus "New" to make one. */
export function CategoryGrid({ kind, categories, value, onChange }: Props) {
	const [adding, setAdding] = useState(false)

	return (
		<fieldset className="grid grid-cols-5 gap-1.5 md:grid-cols-4">
			<legend className="sr-only">Category</legend>
			{categories.map((category) => (
				<button
					key={category.id}
					type="button"
					data-testid={W.category(category.id)}
					aria-pressed={category.id === value}
					onClick={() => onChange(category)}
					className={cn(
						TILE,
						'aria-pressed:border-sidebar-primary/60 aria-pressed:bg-sidebar-primary/15 aria-pressed:text-foreground',
					)}
				>
					<CategoryIcon category={category} size={38} round />
					<span className="w-full truncate text-center">{category.name}</span>
				</button>
			))}
			{!adding && (
				<button
					type="button"
					data-testid={W.newCategory}
					onClick={() => setAdding(true)}
					className={TILE}
				>
					<span
						aria-hidden
						className="grid size-[38px] place-items-center rounded-full"
						style={{
							color: NEW_TILE_COLOR,
							background: `color-mix(in oklch, ${NEW_TILE_COLOR} 16%, transparent)`,
						}}
					>
						<Plus className="size-[19px]" />
					</span>
					New
				</button>
			)}
			{adding && (
				<div className="col-span-full pt-1">
					<NewCategoryField
						kind={kind}
						onCreated={(category) => {
							onChange(category)
							setAdding(false)
						}}
						onCancel={() => setAdding(false)}
					/>
				</div>
			)}
		</fieldset>
	)
}
