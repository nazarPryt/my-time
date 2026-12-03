import type {
	BankCurrencyTotals,
	BankMonthSummary,
	Month,
} from '@my-time/contracts'
import { format, parse } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { formatMoney } from '../../../lib/format-money'
import { formatMonth, shiftMonth } from '../../../lib/month'
import { COMMAND_TEST_IDS as T } from '../test-ids'

type TileKind = 'out' | 'in' | 'net'

interface Props {
	month: Month
	summary: BankMonthSummary | null
	loading: boolean
	onMonthChange: (month: Month) => void
}

const VALUE: Record<TileKind, (totals: BankCurrencyTotals) => number> = {
	out: (t) => t.expenseMinor,
	in: (t) => t.incomeMinor,
	net: (t) => t.netMinor,
}

function toneOf(kind: TileKind, minor: number): string | undefined {
	if (kind === 'in') return 'text-green-600 dark:text-green-400'
	if (kind === 'net' && minor < 0) return 'text-destructive'
	return undefined
}

function Tile({
	kind,
	label,
	totals,
	className,
}: {
	kind: TileKind
	label: string
	totals: BankCurrencyTotals[]
	className?: string
}) {
	const [main, ...rest] = totals
	// Other currencies only when they moved: "UAH 0.00" says nothing.
	const others = rest.filter((t) => VALUE[kind](t) !== 0)

	return (
		<div
			data-testid={T.tile(kind)}
			className={cn(
				'min-w-0 rounded-xl border border-border bg-card px-4 py-3.5',
				className,
			)}
		>
			<div className="truncate text-xs text-muted-foreground">{label}</div>
			{main && (
				<div
					data-testid={T.total(kind, main.currency)}
					className={cn(
						'mt-0.5 truncate text-lg font-semibold tracking-tight tabular-nums md:text-[22px]',
						toneOf(kind, VALUE[kind](main)),
					)}
				>
					{formatMoney(VALUE[kind](main), main.currency)}
				</div>
			)}
			<div className="min-h-4 truncate text-xs text-muted-foreground tabular-nums">
				{others.map((totals) => (
					<span
						key={totals.currency}
						data-testid={T.total(kind, totals.currency)}
						className="mr-2"
					>
						{formatMoney(VALUE[kind](totals), totals.currency)}
					</span>
				))}
			</div>
		</div>
	)
}

function MonthSwitch({
	month,
	onMonthChange,
}: Pick<Props, 'month' | 'onMonthChange'>) {
	const date = parse(month, 'yyyy-MM', new Date())

	return (
		<div className="col-span-2 flex items-center justify-between rounded-xl border border-border bg-card p-1 @2xl:col-span-1 @2xl:flex-col @2xl:justify-center">
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={T.previousMonth}
				aria-label="Previous month"
				onClick={() => onMonthChange(shiftMonth(month, -1))}
			>
				<ChevronLeft />
			</Button>
			<h2
				data-testid={T.month}
				aria-live="polite"
				aria-label={formatMonth(month)}
				className="px-2.5 py-1 text-sm font-semibold whitespace-nowrap"
			>
				{format(date, 'MMM yyyy')}
			</h2>
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={T.nextMonth}
				aria-label="Next month"
				onClick={() => onMonthChange(shiftMonth(month, 1))}
			>
				<ChevronRight />
			</Button>
		</div>
	)
}

/** The month switcher and the month's out / in / net, the first currency large and the rest under it. */
export function MonthTiles({ month, summary, loading, onMonthChange }: Props) {
	const totals = summary?.totals ?? []
	const monthName = format(parse(month, 'yyyy-MM', new Date()), 'LLLL')

	return (
		<section
			aria-label={`${formatMonth(month)} totals`}
			aria-busy={loading}
			data-testid={T.tiles}
			className={cn(
				'mb-5 grid grid-cols-2 gap-2 transition-opacity @2xl:grid-cols-[auto_repeat(3,minmax(0,1fr))] @2xl:gap-3',
				loading && 'opacity-50',
			)}
		>
			<MonthSwitch month={month} onMonthChange={onMonthChange} />
			<Tile kind="out" label={`Spent in ${monthName}`} totals={totals} />
			<Tile kind="in" label="Income" totals={totals} />
			<Tile
				kind="net"
				label="Net"
				totals={totals}
				className="col-span-2 @2xl:col-span-1"
			/>
		</section>
	)
}
