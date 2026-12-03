import type { BankCategory } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { categoryStyle } from '../../../lib/category-style'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

const F = I.form

interface Props {
	categories: BankCategory[]
	value: string
	invalid: boolean
	/** Hides "+ New" while its field is open. */
	adding: boolean
	onChange: (id: string) => void
	onNew: () => void
}

const CHIP =
	'inline-flex h-7.5 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'

/** Every category of the kind as a chip, one tap to choose; "+ New" adds one. */
export function CategoryChips({
	categories,
	value,
	invalid,
	adding,
	onChange,
	onNew,
}: Props) {
	return (
		<div className="flex flex-wrap gap-1.5">
			{categories.map((category) => {
				const selected = category.id === value
				return (
					<button
						key={category.id}
						type="button"
						data-testid={F.category(category.id)}
						aria-pressed={selected}
						onClick={() => onChange(category.id)}
						className={cn(
							CHIP,
							selected
								? 'border-primary bg-primary/12 text-foreground dark:bg-primary/30'
								: 'border-border text-foreground hover:bg-muted/60',
							invalid && !selected && 'border-destructive/50',
						)}
					>
						<span
							aria-hidden
							className="size-2 rounded-full"
							style={{ background: categoryStyle(category).color }}
						/>
						{category.name}
					</button>
				)
			})}
			{!adding && (
				<button
					type="button"
					data-testid={F.newCategory}
					onClick={onNew}
					className={cn(
						CHIP,
						'border-dashed border-border text-muted-foreground hover:text-foreground',
					)}
				>
					<Plus className="size-3.5" />
					New
				</button>
			)}
		</div>
	)
}
