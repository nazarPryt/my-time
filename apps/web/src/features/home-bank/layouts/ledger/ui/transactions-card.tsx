import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import type { HomeBank } from '../../../model/use-home-bank'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import { filterTransactions, type KindFilter } from '../lib/filter-transactions'
import type { Ledger } from '../model/use-ledger'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { TransactionsContent } from './transactions-content'
import { TransactionsToolbar } from './transactions-toolbar'

type Props = {
	bank: HomeBank
	ledger: Ledger
}

/** The month's transactions by day, with search and an All / Out / In switch. */
export function TransactionsCard({ bank, ledger }: Props) {
	const [query, setQuery] = useState('')
	const [kind, setKind] = useState<KindFilter>('all')

	const shown = filterTransactions(
		bank.transactions ?? [],
		{ query, kind },
		bank,
	)

	return (
		<section
			aria-label="Transactions"
			data-testid={T.transactions}
			aria-busy={bank.monthDimmed}
			// clip, not hidden: the day headers stay sticky against the page.
			className={cn(
				'min-w-0 overflow-clip rounded-xl bg-card ring-1 ring-foreground/10 transition-opacity',
				bank.monthDimmed && 'opacity-50',
			)}
		>
			<TransactionsToolbar
				count={bank.transactions ? shown.length : null}
				query={query}
				kind={kind}
				onQuery={setQuery}
				onKind={setKind}
			/>
			{bank.monthError && (
				<div className="px-4 py-3">
					<ErrorWithRetry
						testId={T.monthError}
						retryTestId={T.retryMonth}
						retrying={bank.retryingMonth}
						onRetry={bank.retryMonth}
					>
						{bank.monthError}
					</ErrorWithRetry>
				</div>
			)}
			<TransactionsContent bank={bank} ledger={ledger} shown={shown} />
		</section>
	)
}
