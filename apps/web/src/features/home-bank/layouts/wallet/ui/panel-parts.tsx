import type { Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import type { CategorySpend, MoneyFlow } from '../lib/account-numbers'
import { WALLET_TEST_IDS as W } from '../test-ids'

function FlowBar({
	label,
	minor,
	max,
	currency,
	testId,
	valueClass,
	barClass,
}: {
	label: string
	minor: number
	max: number
	currency: Currency
	testId: string
	valueClass?: string
	barClass: string
}) {
	return (
		<div>
			<div className="mb-1.5 flex justify-between text-[12.5px]">
				<span className="text-muted-foreground">{label}</span>
				<span data-testid={testId} className={cn('tabular-nums', valueClass)}>
					{formatMoney(minor, currency)}
				</span>
			</div>
			<div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
				<div
					className={cn('h-full rounded-full transition-[width]', barClass)}
					style={{ width: `${(minor / max) * 100}%` }}
				/>
			</div>
		</div>
	)
}

/** This month's money in and out as two bars, the bigger one full. */
export function FlowBars({
	flow,
	currency,
}: {
	flow: MoneyFlow
	currency: Currency
}) {
	const max = Math.max(flow.incomeMinor, flow.expenseMinor, 1)

	return (
		<div className="my-[18px] grid gap-2.5">
			<FlowBar
				label="In"
				minor={flow.incomeMinor}
				max={max}
				currency={currency}
				testId={W.panelIn}
				valueClass="text-green-600 dark:text-green-400"
				barClass="bg-green-500"
			/>
			<FlowBar
				label="Out"
				minor={flow.expenseMinor}
				max={max}
				currency={currency}
				testId={W.panelOut}
				barClass="bg-orange-400"
			/>
		</div>
	)
}

/** The categories most money went to this month. */
export function TopSpending({
	rows,
	currency,
}: {
	rows: CategorySpend[]
	currency: Currency
}) {
	if (rows.length === 0) return null

	return (
		<div className="mb-4">
			<h4 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
				Top spending
			</h4>
			<ul className="mt-2.5 grid gap-2">
				{rows.map((row) => (
					<li
						key={row.categoryId ?? 'none'}
						data-testid={W.topCategory}
						className="flex items-center gap-2.5 text-[13px]"
					>
						<CategoryIcon category={row.category} size={26} round />
						<span className="min-w-0 flex-1 truncate">
							{row.category?.name ?? 'No category'}
						</span>
						<span className="tabular-nums">
							{formatMoney(row.minor, currency)}
						</span>
					</li>
				))}
			</ul>
		</div>
	)
}
