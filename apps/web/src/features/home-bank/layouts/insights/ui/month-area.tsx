import type { BankTransaction } from '@my-time/contracts'
import type { HomeBank } from '../../../model/use-home-bank'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import type { MonthInsights } from '../model/use-month-insights'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { CategoryBreakdown } from './category-breakdown'
import { ChartPanel } from './chart-panel'
import { InsightsHero } from './insights-hero'
import { InsightsSkeleton } from './insights-skeleton'
import { TransactionsPanel } from './transactions-panel'

interface Props {
	bank: HomeBank
	insights: MonthInsights
	onAdd: () => void
	onOpen: (transaction: BankTransaction) => void
}

/** Everything that belongs to the month on screen: hero, both panels and the list. */
export function MonthArea({ bank, insights, onAdd, onOpen }: Props) {
	if (bank.monthLoading) return <InsightsSkeleton />

	if (!bank.transactions) {
		return (
			<div className="@4xl:col-span-2">
				<ErrorWithRetry
					testId={I.monthError}
					retryTestId={I.retryMonth}
					retrying={bank.retryingMonth}
					onRetry={bank.retryMonth}
				>
					{bank.monthError}
				</ErrorWithRetry>
			</div>
		)
	}

	const { view, currency, kpis } = insights
	const dimmed = bank.monthDimmed

	return (
		<>
			<div className="@4xl:col-span-2">
				<InsightsHero
					month={bank.month}
					insights={insights}
					dimmed={dimmed}
					onMonthChange={bank.showMonth}
					onCurrencyChange={view.showCurrency}
				/>
				{bank.monthError && (
					<div className="mt-3">
						<ErrorWithRetry
							testId={I.monthError}
							retryTestId={I.retryMonth}
							retrying={bank.retryingMonth}
							onRetry={bank.retryMonth}
						>
							{bank.monthError}
						</ErrorWithRetry>
					</div>
				)}
			</div>
			<div className="grid gap-3.5 sm:gap-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @4xl:col-span-2">
				<CategoryBreakdown
					shares={insights.shares}
					currency={currency}
					showCurrency={insights.currencies.length > 1}
					selectedKey={view.filters.categoryKey}
					dimmed={dimmed}
					onToggle={view.toggleCategory}
				/>
				<ChartPanel
					month={bank.month}
					series={insights.series}
					averageMinor={kpis.perDayMinor}
					currency={currency}
					selectedDay={view.filters.day}
					dimmed={dimmed}
					onToggleDay={view.toggleDay}
				/>
			</div>
			<TransactionsPanel
				month={bank.month}
				today={insights.today}
				all={bank.transactions}
				listed={insights.listed}
				accounts={bank.accounts}
				categories={bank.categories}
				view={view}
				dimmed={dimmed}
				onAdd={onAdd}
				onOpen={onOpen}
			/>
		</>
	)
}
