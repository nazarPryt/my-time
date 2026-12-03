import type { BankCurrencyTotals } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	totals: BankCurrencyTotals
	/** Spent as a percent of income; null with no income. */
	spentShare: number | null
}

/** How much of the bar spending fills: its share of income, all of it without income. */
function fillPercent(totals: BankCurrencyTotals, spentShare: number | null) {
	if (totals.expenseMinor === 0) return 0
	if (spentShare === null) return 100
	return Math.min(100, spentShare)
}

function spentCaption(spentShare: number | null) {
	if (spentShare === null) return 'no income yet'
	return `${spentShare}% of income`
}

/** Spending laid over income: the green left over is what's still unspent. */
export function FlowBar({ totals, spentShare }: Props) {
	const fill = fillPercent(totals, spentShare)
	const over = spentShare !== null && spentShare > 100

	return (
		<div data-testid={I.flow}>
			<div
				aria-hidden
				className="flex h-2.5 overflow-hidden rounded-full bg-green-500/25"
			>
				<span
					className={cn(
						'h-full rounded-full transition-[width] duration-500 ease-out',
						over
							? 'bg-destructive'
							: 'bg-linear-to-r from-orange-500 to-amber-400',
					)}
					style={{ width: `${fill}%` }}
				/>
			</div>
			<div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
				<span>
					Spent{' '}
					<b className="font-semibold text-foreground">
						{formatMoney(totals.expenseMinor, totals.currency)}
					</b>{' '}
					· {spentCaption(spentShare)}
				</span>
				<span>
					Came in{' '}
					<b className="font-semibold text-foreground">
						{formatMoney(totals.incomeMinor, totals.currency)}
					</b>
				</span>
			</div>
		</div>
	)
}
