import type { Currency, Month } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatMonth } from '../../../lib/month'
import { moneyParts } from '../lib/money-parts'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	netMinor: number
	currency: Currency
	month: Month
	isCurrentMonth: boolean
}

function netLabel(netMinor: number, month: Month, isCurrentMonth: boolean) {
	const what = netMinor < 0 ? 'Overspent' : 'Left over'
	if (isCurrentMonth) return `${what} this month`
	return `${what} in ${formatMonth(month)}`
}

/** The month's headline: income minus spending, cents drawn smaller. */
export function NetFigure({
	netMinor,
	currency,
	month,
	isCurrentMonth,
}: Props) {
	const { whole, fraction, after } = moneyParts(netMinor, currency)

	return (
		<div>
			<p data-testid={I.netLabel} className="text-[13px] text-muted-foreground">
				{netLabel(netMinor, month, isCurrentMonth)}
			</p>
			<p
				data-testid={I.net}
				className={cn(
					'mt-1 mb-4 text-[38px] font-semibold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-[46px]',
					netMinor < 0 && 'text-destructive',
				)}
			>
				{whole}
				<span className="text-[0.6em] tracking-[-0.02em] opacity-60">
					{fraction}
					{after}
				</span>
			</p>
		</div>
	)
}
