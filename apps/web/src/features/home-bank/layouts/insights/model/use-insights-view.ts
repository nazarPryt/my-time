import type { Currency, Month } from '@my-time/contracts'
import { useState } from 'react'
import { type ListFilters, NO_FILTERS } from '../lib/filter-transactions'

interface ViewState extends ListFilters {
	/** The month these choices were made in; a new month starts clean. */
	month: Month
	currency: Currency | null
}

/**
 * The currency the hero shows and the list's category/day filters. Another
 * month clears both filters; another currency clears the category.
 */
export function useInsightsView(month: Month, currencies: Currency[]) {
	const [state, setState] = useState<ViewState>({
		month,
		currency: null,
		...NO_FILTERS,
	})

	const current: ViewState =
		state.month === month
			? state
			: { month, currency: state.currency, ...NO_FILTERS }
	const fallback = currencies[0] ?? 'EUR'
	const currency =
		current.currency && currencies.includes(current.currency)
			? current.currency
			: fallback

	const update = (change: Partial<ViewState>) =>
		setState({ ...current, ...change })

	return {
		currency,
		filters: { categoryKey: current.categoryKey, day: current.day },
		showCurrency: (next: Currency) =>
			update({ currency: next, categoryKey: null }),
		toggleCategory: (key: string) =>
			update({ categoryKey: current.categoryKey === key ? null : key }),
		toggleDay: (day: string) =>
			update({ day: current.day === day ? null : day }),
		clearCategory: () => update({ categoryKey: null }),
		clearDay: () => update({ day: null }),
		clearFilters: () => update(NO_FILTERS),
	}
}

export type InsightsView = ReturnType<typeof useInsightsView>
