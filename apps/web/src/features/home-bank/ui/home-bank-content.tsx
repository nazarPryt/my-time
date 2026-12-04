import type { HomeBankLayout } from '@my-time/contracts'
import { Suspense, useEffect } from 'react'
import { findLayout } from '../layouts/registry'
import { rememberLayout } from '../lib/last-layout'
import type { HomeBank } from '../model/use-home-bank'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { ErrorWithRetry } from './error-with-retry'
import { FirstAccountCard } from './first-account-card'
import { HomeBankSkeleton } from './home-bank-skeleton'

interface Props {
	bank: HomeBank
	layout: HomeBankLayout | null
}

/** Loading, errors and the first account look the same in every layout. */
export function HomeBankContent({ bank, layout }: Props) {
	useEffect(() => {
		if (layout) rememberLayout(findLayout(layout).id)
	}, [layout])

	if (bank.status === 'loading' || layout === null)
		return <HomeBankSkeleton layout={layout} />

	if (bank.status === 'error') {
		return (
			<div className="max-w-3xl mx-auto">
				<ErrorWithRetry
					testId={T.error}
					retryTestId={T.retry}
					onRetry={bank.retry}
				>
					{bank.error}
				</ErrorWithRetry>
			</div>
		)
	}

	if (bank.accounts.length === 0) {
		return (
			<div className="max-w-3xl mx-auto">
				<FirstAccountCard />
			</div>
		)
	}

	const { View, id } = findLayout(layout)

	return (
		<Suspense fallback={<HomeBankSkeleton layout={id} />}>
			<View bank={bank} />
		</Suspense>
	)
}
