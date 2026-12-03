import type { Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { Card } from '@/shared/ui/card'
import type { CategoryShare } from '../lib/category-shares'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { CategoryRow } from './category-row'
import { PanelHeader } from './panel-header'

interface Props {
	shares: CategoryShare[]
	currency: Currency
	/** Say which currency when the month has several. */
	showCurrency: boolean
	selectedKey: string | null
	dimmed: boolean
	onToggle: (key: string) => void
}

function CategoryRows({
	shares,
	currency,
	showCurrency,
	selectedKey,
	onToggle,
}: Omit<Props, 'dimmed'>) {
	if (shares.length === 0) {
		return (
			<p
				data-testid={I.categoriesEmpty}
				className="px-4 py-10 text-center text-sm text-muted-foreground"
			>
				{showCurrency
					? `No spending in ${currency} this month.`
					: 'No spending this month.'}
			</p>
		)
	}

	return (
		<ul className="px-2 pb-3">
			{shares.map((row) => (
				<CategoryRow
					key={row.key}
					row={row}
					currency={currency}
					selected={row.key === selectedKey}
					dimmed={selectedKey !== null && row.key !== selectedKey}
					onToggle={() => onToggle(row.key)}
				/>
			))}
		</ul>
	)
}

/** "Where it went": one bar per category, its share of the month's spending. Picking one filters the list. */
export function CategoryBreakdown({ dimmed, ...props }: Props) {
	return (
		<Card
			data-testid={I.categories}
			aria-busy={dimmed}
			className={cn(
				'gap-0 rounded-2xl py-0 transition-opacity',
				dimmed && 'opacity-50',
			)}
		>
			<PanelHeader title="Where it went">
				<span className="text-xs text-muted-foreground">
					Choose a category to filter
				</span>
			</PanelHeader>
			<CategoryRows {...props} />
		</Card>
	)
}
