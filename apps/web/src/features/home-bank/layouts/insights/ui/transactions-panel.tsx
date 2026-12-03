import type {
	BankAccount,
	BankCategory,
	BankTransaction,
	Month,
} from '@my-time/contracts'
import { format, parse } from 'date-fns'
import { Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { formatDay, formatMonth } from '../../../lib/month'
import { UNCATEGORISED } from '../lib/category-shares'
import type { ListFilters } from '../lib/filter-transactions'
import type { InsightsView } from '../model/use-insights-view'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { DayGroups } from './day-groups'
import { FilterChip } from './filter-chip'

interface Props {
	month: Month
	today: string
	/** Every transaction of the month. */
	all: BankTransaction[]
	/** The ones that pass the filters. */
	listed: BankTransaction[]
	accounts: BankAccount[]
	categories: BankCategory[]
	view: InsightsView
	dimmed: boolean
	onAdd: () => void
	onOpen: (transaction: BankTransaction) => void
}

function categoryName(key: string, categories: BankCategory[]) {
	if (key === UNCATEGORISED) return 'No category'
	return categories.find((c) => c.id === key)?.name ?? 'Category'
}

function ListCaption({
	month,
	count,
	filters,
	categories,
	view,
}: {
	month: Month
	count: number
	filters: ListFilters
	categories: BankCategory[]
	view: InsightsView
}) {
	if (filters.categoryKey === null && filters.day === null) {
		const name = format(parse(month, 'yyyy-MM', new Date()), 'LLLL')
		return (
			<span
				data-testid={I.transactionsCount}
				className="text-[12.5px] text-muted-foreground"
			>
				{count} in {name}
			</span>
		)
	}

	return (
		<>
			{filters.categoryKey !== null && (
				<FilterChip
					testId={I.filterChip('category')}
					label={categoryName(filters.categoryKey, categories)}
					clearLabel="Show every category"
					onClear={view.clearCategory}
				/>
			)}
			{filters.day !== null && (
				<FilterChip
					testId={I.filterChip('day')}
					label={formatDay(filters.day)}
					clearLabel="Show every day"
					onClear={view.clearDay}
				/>
			)}
		</>
	)
}

function ListBody({
	month,
	today,
	all,
	listed,
	accounts,
	categories,
	view,
	onAdd,
	onOpen,
}: Omit<Props, 'dimmed'>) {
	if (all.length === 0) {
		return (
			<div
				data-testid={I.transactionsEmpty}
				className="flex flex-col items-center gap-3 px-4 py-10 text-center"
			>
				<p className="text-sm text-muted-foreground">
					Nothing recorded in {formatMonth(month)}.
				</p>
				<Button size="sm" variant="outline" onClick={onAdd}>
					<Plus />
					Add a transaction
				</Button>
			</div>
		)
	}

	if (listed.length === 0) {
		return (
			<div
				data-testid={I.transactionsNoMatch}
				className="flex flex-col items-center gap-3 px-4 py-10 text-center"
			>
				<p className="text-sm text-muted-foreground">
					Nothing matches these filters.
				</p>
				<Button
					size="sm"
					variant="outline"
					data-testid={I.clearFilters}
					onClick={view.clearFilters}
				>
					Show everything
				</Button>
			</div>
		)
	}

	return (
		<DayGroups
			transactions={listed}
			accounts={accounts}
			categories={categories}
			today={today}
			onOpen={onOpen}
		/>
	)
}

/** The month's entries by day, narrowed by the category and day chosen above. */
export function TransactionsPanel({ dimmed, ...props }: Props) {
	return (
		<Card
			data-testid={I.transactions}
			aria-busy={dimmed}
			className={cn(
				'min-w-0 gap-0 rounded-2xl py-0 transition-opacity',
				dimmed && 'opacity-50',
			)}
		>
			<div className="flex flex-wrap items-center gap-2 border-b border-border py-3 pr-3.5 pl-4 sm:pl-4.5">
				<h2 className="mr-1.5 text-sm font-semibold text-foreground">
					Transactions
				</h2>
				<ListCaption
					month={props.month}
					count={props.all.length}
					filters={props.view.filters}
					categories={props.categories}
					view={props.view}
				/>
				<span className="flex-1" />
				<Button
					size="sm"
					variant="outline"
					data-testid={I.listAdd}
					onClick={props.onAdd}
				>
					<Plus />
					Add
				</Button>
			</div>
			<ListBody {...props} />
		</Card>
	)
}
