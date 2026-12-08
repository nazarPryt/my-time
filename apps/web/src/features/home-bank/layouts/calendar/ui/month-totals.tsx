import type { BankMonthSummary, Currency } from '@my-time/contracts'
import {
	ArrowDownLeft,
	ArrowUpRight,
	type LucideIcon,
	Scale,
} from 'lucide-react'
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

type Tone = 'in' | 'out' | 'up' | 'down'

const TONES: Record<Tone, { badge: string; value: string }> = {
	in: {
		badge: 'bg-green-500/15 text-green-600 dark:text-green-400',
		value: 'text-green-600 dark:text-green-400',
	},
	out: {
		badge: 'bg-red-500/15 text-red-600 dark:text-red-400',
		value: 'text-foreground',
	},
	up: { badge: 'bg-primary/15 text-primary', value: 'text-foreground' },
	down: {
		badge: 'bg-destructive/15 text-destructive',
		value: 'text-destructive',
	},
}

/** One figure as a small card: a coloured icon, the label and the amount. */
function Total({
	label,
	value,
	testId,
	icon: Icon,
	tone,
}: {
	label: string
	value: string
	testId: string
	icon: LucideIcon
	tone: Tone
}) {
	const colors = TONES[tone]

	return (
		<div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-border bg-card px-2 py-2 sm:px-3 sm:py-2.5 @2xl/cal:min-w-[150px]">
			<span
				aria-hidden
				className={cn(
					'flex size-8 shrink-0 items-center justify-center rounded-lg max-sm:hidden',
					colors.badge,
				)}
			>
				<Icon className="size-4" />
			</span>
			<div className="min-w-0">
				<dt className="text-[10px] font-medium sm:text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
					{label}
				</dt>
				<dd
					data-testid={testId}
					className={cn(
						'truncate text-[13px] font-semibold tabular-nums sm:text-base',
						colors.value,
					)}
				>
					{value}
				</dd>
			</div>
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
			<dl data-testid={C.totals(currency)} className="grid grid-cols-3 gap-2">
				<Total
					label="Income"
					testId={C.income}
					value={formatSigned('income', main.incomeMinor, currency)}
					icon={ArrowDownLeft}
					tone="in"
				/>
				<Total
					label="Spent"
					testId={C.spent}
					value={formatSigned('expense', main.expenseMinor, currency)}
					icon={ArrowUpRight}
					tone="out"
				/>
				<Total
					label="Net"
					testId={C.net}
					value={formatNet(main.netMinor, currency)}
					icon={Scale}
					tone={main.netMinor < 0 ? 'down' : 'up'}
				/>
			</dl>
			{others.length > 0 && (
				<div className="space-y-0.5 px-1 text-xs text-muted-foreground">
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
