import type { BankCurrencyTotals, BankMonthSummary } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { activeTotals, formatNet } from '../lib/money'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	summary: BankMonthSummary | null
	loading: boolean
}

function Figure({
	label,
	value,
	testId,
	main,
	className,
}: {
	label: string
	value: string
	testId: string
	main: boolean
	className?: string
}) {
	return (
		<span className="flex items-baseline gap-2 max-md:flex-col max-md:gap-0">
			<span className="text-xs text-muted-foreground">{label}</span>
			<span
				data-testid={testId}
				className={cn(
					'tabular-nums',
					main ? 'text-[15px] font-semibold' : 'text-[13px] font-medium',
					!main && 'text-muted-foreground',
					className,
				)}
			>
				{value}
			</span>
		</span>
	)
}

function CurrencyLine({
	totals,
	main,
}: {
	totals: BankCurrencyTotals
	main: boolean
}) {
	const { currency } = totals

	return (
		<div data-testid={T.stat(currency)} className="contents">
			<span className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground">
				{currency}
			</span>
			<Figure
				label="In"
				testId={T.statIn}
				main={main}
				value={formatNet(totals.incomeMinor, currency)}
				className={cn(
					'text-green-600 dark:text-green-400',
					!main && 'opacity-75',
				)}
			/>
			<Figure
				label="Out"
				testId={T.statOut}
				main={main}
				// 0 - x, not -x: a minus zero would print as "-€0.00".
				value={formatMoney(0 - totals.expenseMinor, currency)}
			/>
			<Figure
				label="Net"
				testId={T.statNet}
				main={main}
				value={formatNet(totals.netMinor, currency)}
				className={cn(totals.netMinor < 0 && 'text-destructive')}
			/>
		</div>
	)
}

/** In / Out / Net per currency that had any this month. */
export function MonthStats({ summary, loading }: Props) {
	if (!summary) return null

	const totals = activeTotals(summary.totals)

	if (totals.length === 0) {
		return (
			<p data-testid={T.noActivity} className="text-sm text-muted-foreground">
				Nothing in or out this month yet.
			</p>
		)
	}

	return (
		<div
			data-testid={T.stats}
			aria-busy={loading}
			className={cn(
				'grid grid-cols-[auto_repeat(3,auto)] items-baseline gap-x-7 gap-y-0.5 transition-opacity max-md:w-full max-md:grid-cols-[auto_repeat(3,1fr)] max-md:gap-x-2.5',
				loading && 'opacity-50',
			)}
		>
			{totals.map((line, index) => (
				<CurrencyLine key={line.currency} totals={line} main={index === 0} />
			))}
		</div>
	)
}
