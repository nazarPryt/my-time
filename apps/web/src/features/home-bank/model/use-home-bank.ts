import type { Month } from '@my-time/contracts'
import {
	keepPreviousData,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'
import { useState } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { homeBankKeys } from '../api/keys'
import { homeBankQueries } from '../api/queries'
import { currentMonth } from '../lib/month'
import { ERRORS } from './error-messages'

/** `error`: balances or categories never loaded, so there is nothing to show. */
export type HomeBankStatus = 'loading' | 'error' | 'ready'

/** Balances, categories and the month on screen; every visit starts on this month. */
export function useHomeBank() {
	const queryClient = useQueryClient()
	const timeZone = useAccountTimeZone()

	const [openedOn] = useState<Month>(() => currentMonth(timeZone))
	const [month, setMonth] = useState(openedOn)

	const accounts = useQuery(homeBankQueries.accounts())
	const categories = useQuery(homeBankQueries.categories())
	// During a switch the last month stays on screen, dimmed, until the new one arrives.
	const shown = useQuery({
		...homeBankQueries.month(month),
		placeholderData: keepPreviousData,
	})

	function status(): HomeBankStatus {
		if (accounts.isLoadingError || categories.isLoadingError) return 'error'
		if (accounts.isPending || categories.isPending) return 'loading'
		// The first paint also waits for the month it opened on; after that, a month with nothing to dim gets its own skeleton.
		if (month === openedOn && shown.isPending && !shown.isFetched)
			return 'loading'
		return 'ready'
	}

	const pageStatus = status()

	function error(): string | null {
		if (pageStatus === 'error') return ERRORS.load
		if (accounts.isRefetchError) return ERRORS.balances
		return null
	}

	return {
		status: pageStatus,
		/** Why the page couldn't load, or why the balances may be out of date. */
		error: error(),
		/** Back to the skeleton while everything loads again. */
		retry: () => void queryClient.resetQueries({ queryKey: homeBankKeys.all }),
		month,
		showMonth: (next: Month) => setMonth(next),
		accounts: accounts.data ?? [],
		categories: categories.data ?? [],
		/** Nothing on screen to dim: a failed month retrying, or switching after the first one failed. */
		monthLoading: shown.isPending,
		/** The previous month stays on screen, dimmed, while this one loads. */
		monthDimmed: shown.isPlaceholderData,
		monthError: shown.isError ? ERRORS.month : null,
		retryMonth: () => void shown.refetch(),
		/** A failed reload retrying; rows stay on screen, so only the button shows it. */
		retryingMonth: shown.isError && shown.isFetching,
		/** Kept when a reload fails; undefined while loading or after a failed first load. */
		transactions: shown.data?.transactions,
		summary: shown.data?.summary ?? null,
	}
}

export type HomeBank = ReturnType<typeof useHomeBank>
