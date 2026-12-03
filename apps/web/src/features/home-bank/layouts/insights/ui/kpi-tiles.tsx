import type { BankCurrencyTotals, Month } from '@my-time/contracts'
import { format, parse } from 'date-fns'
import {
	CalendarDays,
	ChartColumn,
	TrendingDown,
	TrendingUp,
} from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { formatShare } from '../lib/category-shares'
import type { InsightsKpis } from '../model/use-month-insights'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { KpiTile } from './kpi-tile'

interface Props {
	totals: BankCurrencyTotals
	kpis: InsightsKpis
}

/** "October" */
function monthName(month: Month) {
	return format(parse(month, 'yyyy-MM', new Date()), 'LLLL')
}

function plural(count: number, one: string, many: string) {
	return `${count} ${count === 1 ? one : many}`
}

/** "+8% vs October", in red when spending went up and green when it went down. */
function SpentChange({ kpis }: { kpis: InsightsKpis }) {
	const previous = monthName(kpis.previousMonth)
	if (kpis.previousLoading) return <>Comparing with {previous}…</>
	if (kpis.previousSpentMinor === null) return <>No {previous} to compare</>
	if (kpis.spentChange === null) return <>Nothing spent in {previous}</>

	const up = kpis.spentChange > 0
	return (
		<>
			<span
				className={cn(
					'font-medium',
					up ? 'text-destructive' : 'text-green-600 dark:text-green-400',
				)}
			>
				{up ? '+' : ''}
				{kpis.spentChange}%
			</span>{' '}
			vs {previous}
		</>
	)
}

function perDayDetail(days: number) {
	if (days === 0) return 'the month hasn’t started'
	return `average over ${plural(days, 'day', 'days')}`
}

function incomeDetail(count: number) {
	if (count === 0) return 'no income yet'
	return plural(count, 'payment', 'payments')
}

function Biggest({ kpis }: { kpis: InsightsKpis }) {
	if (!kpis.biggest) return <>—</>

	return (
		<>
			<CategoryIcon category={kpis.biggest.category} size={24} round />
			<span className="truncate">
				{kpis.biggest.category?.name ?? 'No category'}
			</span>
		</>
	)
}

function biggestDetail(kpis: InsightsKpis, totals: BankCurrencyTotals) {
	if (!kpis.biggest) return 'nothing spent yet'
	return `${formatMoney(kpis.biggest.minor, totals.currency)} · ${formatShare(kpis.biggest.share)} of spending`
}

/** Four figures beside the big number: spent, income, per day, the biggest category. */
export function KpiTiles({ totals, kpis }: Props) {
	const { currency } = totals

	return (
		<dl className="relative grid grid-cols-2 content-center gap-2.5">
			<KpiTile
				testId={I.kpi.spent}
				icon={TrendingDown}
				label="Spent"
				value={formatMoney(totals.expenseMinor, currency)}
				detail={<SpentChange kpis={kpis} />}
			/>
			<KpiTile
				testId={I.kpi.income}
				icon={TrendingUp}
				label="Income"
				value={formatMoney(totals.incomeMinor, currency)}
				valueClassName="text-green-600 dark:text-green-400"
				detail={incomeDetail(kpis.incomeCount)}
			/>
			<KpiTile
				testId={I.kpi.perDay}
				icon={CalendarDays}
				label="Per day"
				value={
					kpis.perDayMinor === null
						? '—'
						: formatMoney(kpis.perDayMinor, currency)
				}
				detail={perDayDetail(kpis.days)}
			/>
			<KpiTile
				testId={I.kpi.biggest}
				icon={ChartColumn}
				label="Biggest"
				value={<Biggest kpis={kpis} />}
				valueClassName="flex items-center gap-2"
				detail={biggestDetail(kpis, totals)}
			/>
		</dl>
	)
}
