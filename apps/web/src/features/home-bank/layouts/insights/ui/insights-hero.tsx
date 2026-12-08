import type { Currency, Month } from '@my-time/contracts'
import { useAccountTimeZone } from '@/shared/lib/account'
import { cn } from '@/shared/lib/cn'
import { Card } from '@/shared/ui/card'
import { currentMonth } from '../../../lib/month'
import type { MonthInsights } from '../model/use-month-insights'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { CurrencyToggle } from './currency-toggle'
import { FlowBar } from './flow-bar'
import { KpiTiles } from './kpi-tiles'
import { MonthSwitcher } from './month-switcher'
import { NetFigure } from './net-figure'

interface Props {
	month: Month
	insights: MonthInsights
	dimmed: boolean
	onMonthChange: (month: Month) => void
	onCurrencyChange: (currency: Currency) => void
}

/** The month at a glance: what's left over, spent against income, and four figures. */
export function InsightsHero({
	month,
	insights,
	dimmed,
	onMonthChange,
	onCurrencyChange,
}: Props) {
	const timeZone = useAccountTimeZone()

	const { totals, currencies, currency, kpis } = insights

	return (
		<Card
			data-testid={I.hero}
			aria-busy={dimmed}
			className="relative grid gap-4 overflow-hidden rounded-2xl p-3.5 sm:p-6 @4xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] @4xl:gap-7"
		>
			{/* A soft glow of the brand colour from the top-left corner. */}
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_140%_at_0%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_55%),radial-gradient(80%_120%_at_100%_100%,color-mix(in_oklch,var(--color-green-500)_6%,transparent),transparent_60%)] dark:bg-[radial-gradient(120%_140%_at_0%_0%,color-mix(in_oklch,var(--primary)_40%,transparent),transparent_55%),radial-gradient(80%_120%_at_100%_100%,color-mix(in_oklch,var(--color-green-500)_8%,transparent),transparent_60%)]"
			/>
			<div
				className={cn(
					'relative min-w-0 transition-opacity',
					dimmed && 'opacity-50',
				)}
			>
				<div className="mb-4 flex flex-wrap items-center gap-2 sm:gap-2.5">
					<MonthSwitcher month={month} onChange={onMonthChange} />
					{currencies.length > 1 && (
						<CurrencyToggle
							currencies={currencies}
							value={currency}
							onChange={onCurrencyChange}
						/>
					)}
				</div>
				<NetFigure
					netMinor={totals.netMinor}
					currency={currency}
					month={month}
					isCurrentMonth={month === currentMonth(timeZone)}
				/>
				<FlowBar totals={totals} spentShare={kpis.spentShareOfIncome} />
			</div>
			<div
				className={cn(
					'relative grid transition-opacity',
					dimmed && 'opacity-50',
				)}
			>
				<KpiTiles totals={totals} kpis={kpis} />
			</div>
		</Card>
	)
}
