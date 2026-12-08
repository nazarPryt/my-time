import type { Currency } from '@my-time/contracts'
import { useMemo } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { todayIso } from '../../../lib/month'
import type { HomeBank } from '../../../model/use-home-bank'
import { categoryShares } from '../lib/category-shares'
import { dailySeries } from '../lib/daily-series'
import { filterTransactions } from '../lib/filter-transactions'
import {
	changePercent,
	daysCounted,
	incomeCount,
	monthCurrencies,
	perDayMinor,
	spentShareOfIncome,
	totalsIn,
} from '../lib/kpis'
import { useInsightsView } from './use-insights-view'
import { usePreviousMonth } from './use-previous-month'

/** Everything the page shows about the month on screen, in the currency chosen. */
export function useMonthInsights(bank: HomeBank) {
	const timeZone = useAccountTimeZone()
	const previous = usePreviousMonth(bank.month)

	const today = todayIso(timeZone)
	const preferred: Currency =
		bank.accounts.find((a) => a.isDefault)?.currency ??
		bank.accounts[0]?.currency ??
		'EUR'
	const currencies = monthCurrencies(bank.summary, preferred)

	const view = useInsightsView(bank.month, currencies)

	const { currency } = view
	const { categoryKey, day } = view.filters
	const transactions = bank.transactions
	const currencyOf = useMemo(
		() => new Map(bank.accounts.map((a) => [a.id, a.currency])),
		[bank.accounts],
	)
	const shares = useMemo(
		() =>
			categoryShares(transactions ?? [], bank.categories, currencyOf, currency),
		[transactions, bank.categories, currencyOf, currency],
	)
	const series = useMemo(
		() =>
			dailySeries(bank.month, today, transactions ?? [], currencyOf, currency),
		[bank.month, today, transactions, currencyOf, currency],
	)
	const listed = useMemo(
		() => filterTransactions(transactions ?? [], { categoryKey, day }),
		[transactions, categoryKey, day],
	)
	const totals = totalsIn(bank.summary, currency)
	const previousTotals = previous.summary
		? totalsIn(previous.summary, currency)
		: null
	const days = daysCounted(bank.month, today)

	return {
		today,
		currencies,
		currency,
		view,
		totals,
		shares,
		series,
		/** The month's transactions that pass the filters. */
		listed,
		kpis: {
			previousMonth: previous.month,
			previousLoading: previous.loading,
			/** Null when last month isn't known or spent nothing. */
			spentChange: previousTotals
				? changePercent(totals.expenseMinor, previousTotals.expenseMinor)
				: null,
			previousSpentMinor: previousTotals?.expenseMinor ?? null,
			incomeCount: incomeCount(transactions ?? [], currencyOf, currency),
			days,
			perDayMinor: perDayMinor(totals.expenseMinor, days),
			biggest: shares[0] ?? null,
			spentShareOfIncome: spentShareOfIncome(totals),
		},
	}
}

export type MonthInsights = ReturnType<typeof useMonthInsights>
export type InsightsKpis = MonthInsights['kpis']
