import type { BankMonthSummary, Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import {
	formatNet,
	formatSigned,
	formatWholeMoney,
	formatWholeNet,
} from '../lib/cell-money'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	summary: BankMonthSummary | null
	/** The grid's currency, shown large; the others get a line each. */
	currency: Currency
	loading: boolean
}

function Total({
	label,
	value,
	testId,
	className,
}: {
	label: string
	value: string
	testId: string
	className?: string
}) {
	return (
		<div className="min-w-0">
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd
				data-testid={testId}
				className={cn(
					'truncate text-base font-semibold tabular-nums @2xl/cal:text-lg',
					className,
				)}
			>
				{value}
			</dd>
		</div>
	)
}

/** The month's income, spending and net: large in the grid's currency, one line for each other. */
export function MonthTotals({ summary, currency, loading }: Props) {
	const totals = summary?.totals ?? []
	const main = totals.find((t) => t.currency === currency) ?? {
		currency,
		incomeMinor: 0,
		expenseMinor: 0,
		netMinor: 0,
	}
	const others = totals.filter((t) => t.currency !== currency)

	return (
		<div
			data-testid={C.summary}
			aria-busy={loading}
			className={cn(
				'flex w-full flex-col gap-1 transition-opacity @2xl/cal:w-auto',
				loading && 'opacity-50',
			)}
		>
			<dl
				data-testid={C.totals(currency)}
				className="grid grid-cols-3 gap-2 @2xl/cal:flex @2xl/cal:gap-6"
			>
				<Total
					label="Income"
					testId={C.income}
					value={formatSigned('income', main.incomeMinor, currency)}
					className="text-green-600 dark:text-green-400"
				/>
				<Total
					label="Spent"
					testId={C.spent}
					value={formatSigned('expense', main.expenseMinor, currency)}
				/>
				<Total
					label="Net"
					testId={C.net}
					value={formatNet(main.netMinor, currency)}
					className={cn(main.netMinor < 0 && 'text-destructive')}
				/>
			</dl>
			{others.length > 0 && (
				<div className="space-y-0.5 text-xs text-muted-foreground">
					{others.map((t) => (
						<p
							key={t.currency}
							data-testid={C.totals(t.currency)}
							className="tabular-nums"
						>
							{t.currency}: in {formatWholeMoney(t.incomeMinor, t.currency)} ·
							out {formatWholeMoney(t.expenseMinor, t.currency)} · net{' '}
							{formatWholeNet(t.netMinor, t.currency)}
						</p>
					))}
				</div>
			)}
		</div>
	)
}
