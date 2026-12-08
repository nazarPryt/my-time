import type { BankCurrencyTotals, BankMonthSummary } from '@my-time/contracts'
import {
	ArrowDownLeft,
	ArrowUpRight,
	type LucideIcon,
	Scale,
} from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { activeTotals, formatNet } from '../lib/money'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	summary: BankMonthSummary | null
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
	up: {
		badge: 'bg-primary/15 text-primary',
		value: 'text-foreground',
	},
	down: {
		badge: 'bg-destructive/15 text-destructive',
		value: 'text-destructive',
	},
}

function StatTile({
	label,
	value,
	testId,
	icon: Icon,
	tone,
	main,
}: {
	label: string
	value: string
	testId: string
	icon: LucideIcon
	tone: Tone
	main: boolean
}) {
	const colors = TONES[tone]

	return (
		<div
			className={cn(
				'flex min-w-0 items-center gap-2.5 rounded-xl border border-border bg-card',
				main ? 'px-2 py-2 sm:px-3 sm:py-2.5' : 'px-2.5 py-1.5',
			)}
		>
			<span
				aria-hidden
				className={cn(
					'flex shrink-0 items-center justify-center rounded-lg max-sm:hidden',
					main ? 'size-8' : 'size-6',
					colors.badge,
				)}
			>
				<Icon className={main ? 'size-4' : 'size-3.5'} />
			</span>
			<div className="min-w-0">
				<div className="text-[10px] font-medium uppercase sm:text-[11px] tracking-[0.06em] text-muted-foreground">
					{label}
				</div>
				<div
					data-testid={testId}
					className={cn(
						'truncate tabular-nums',
						main
							? 'text-[13px] font-semibold sm:text-base'
							: 'text-[13px] font-medium',
						colors.value,
					)}
				>
					{value}
				</div>
			</div>
		</div>
	)
}

function CurrencyStats({
	totals,
	main,
	showCurrency,
}: {
	totals: BankCurrencyTotals
	main: boolean
	showCurrency: boolean
}) {
	const { currency } = totals
	const suffix = showCurrency ? ` · ${currency}` : ''

	return (
		<div
			data-testid={T.stat(currency)}
			className="grid grid-cols-3 gap-2 max-lg:w-full lg:min-w-[480px]"
		>
			<StatTile
				label={`In${suffix}`}
				testId={T.statIn}
				icon={ArrowDownLeft}
				tone="in"
				main={main}
				value={formatNet(totals.incomeMinor, currency)}
			/>
			<StatTile
				label={`Out${suffix}`}
				testId={T.statOut}
				icon={ArrowUpRight}
				tone="out"
				main={main}
				// 0 - x, not -x: a minus zero would print as "-€0.00".
				value={formatMoney(0 - totals.expenseMinor, currency)}
			/>
			<StatTile
				label={`Net${suffix}`}
				testId={T.statNet}
				icon={Scale}
				tone={totals.netMinor < 0 ? 'down' : 'up'}
				main={main}
				value={formatNet(totals.netMinor, currency)}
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
				'flex flex-col gap-2 transition-opacity max-lg:w-full',
				loading && 'opacity-50',
			)}
		>
			{totals.map((line, index) => (
				<CurrencyStats
					key={line.currency}
					totals={line}
					main={index === 0}
					showCurrency={totals.length > 1}
				/>
			))}
		</div>
	)
}
