import type { Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { categoryStyle } from '../../../lib/category-style'
import { formatMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { type CategoryShare, formatShare } from '../lib/category-shares'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	row: CategoryShare
	currency: Currency
	selected: boolean
	/** Another category is the filter, so this one steps back. */
	dimmed: boolean
	onToggle: () => void
}

export function CategoryRow({
	row,
	currency,
	selected,
	dimmed,
	onToggle,
}: Props) {
	const name = row.category?.name ?? 'No category'
	const { color } = categoryStyle(row.category)

	return (
		<li>
			<button
				type="button"
				data-testid={I.category(row.key)}
				aria-pressed={selected}
				aria-label={`${name}: ${formatMoney(row.minor, currency)}, ${formatShare(row.share)} of spending`}
				onClick={onToggle}
				className={cn(
					'grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 rounded-[10px] px-2.5 py-2 text-left transition-[background-color,opacity] outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50',
					selected && 'bg-primary/12 hover:bg-primary/15 dark:bg-primary/25',
					dimmed && 'opacity-45 hover:opacity-80',
				)}
			>
				<CategoryIcon
					category={row.category}
					size={34}
					className="row-span-2"
				/>
				<span className="truncate text-sm font-medium text-foreground">
					{name}
					<span className="ml-1.5 text-xs font-normal text-muted-foreground">
						{row.count}×
					</span>
				</span>
				<span className="text-sm font-semibold tabular-nums text-foreground">
					<span data-testid={I.categoryAmount}>
						{formatMoney(row.minor, currency)}
					</span>
					<span
						data-testid={I.categoryShare}
						className="ml-2 inline-block w-9 text-right text-xs font-normal text-muted-foreground"
					>
						{formatShare(row.share)}
					</span>
				</span>
				<span
					aria-hidden
					className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted"
				>
					<span
						className="block h-full min-w-1 rounded-full transition-[width] duration-500 ease-out"
						style={{ width: `${row.share * 100}%`, background: color }}
					/>
				</span>
			</button>
		</li>
	)
}
