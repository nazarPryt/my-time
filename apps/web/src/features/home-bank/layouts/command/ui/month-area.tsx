import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import type { HomeBank } from '../../../model/use-home-bank'
import { HOME_BANK_TEST_IDS } from '../../../test-ids'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import type { CommandBarState } from '../model/use-command-bar'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { Ledger } from './ledger'
import { MonthTiles } from './month-tiles'

const ROWS = ['w-2/5', 'w-1/3', 'w-1/2', 'w-1/4', 'w-2/5'] as const

function LedgerSkeleton() {
	return (
		<SkeletonStatus
			label="Loading the month…"
			data-testid={T.monthLoading}
			className="overflow-hidden rounded-xl border border-border bg-card"
		>
			{ROWS.map((width) => (
				<div
					key={width}
					className="flex h-11 items-center gap-3 border-b border-border px-4.5 last:border-b-0"
				>
					<Skeleton className="h-3 w-10" />
					<Skeleton className="size-6.5 rounded-full" />
					<Skeleton className={`h-3.5 ${width}`} />
					<Skeleton className="ml-auto h-3.5 w-16" />
				</div>
			))}
		</SkeletonStatus>
	)
}

function MonthLedger({ bank, bar }: { bank: HomeBank; bar: CommandBarState }) {
	if (bank.monthLoading) return <LedgerSkeleton />
	if (!bank.transactions) return null

	return (
		<Ledger
			month={bank.month}
			transactions={bank.transactions}
			accounts={bank.accounts}
			categories={bank.categories}
			loading={bank.monthDimmed}
			editingId={bar.editing?.id ?? null}
			savedId={bar.savedId}
			onEdit={bar.edit}
			onDelete={bar.remove}
		/>
	)
}

/** The month's tiles over its ledger, with the month's loading and errors. */
export function MonthTilesArea({ bank }: { bank: HomeBank }) {
	return (
		<>
			<MonthTiles
				month={bank.month}
				summary={bank.summary}
				loading={bank.monthDimmed || bank.monthLoading}
				onMonthChange={bank.showMonth}
			/>
			{bank.error && (
				<p
					data-testid={HOME_BANK_TEST_IDS.error}
					role="alert"
					className="mb-4 text-sm text-destructive"
				>
					{bank.error}
				</p>
			)}
		</>
	)
}

export function MonthLedgerArea({
	bank,
	bar,
}: {
	bank: HomeBank
	bar: CommandBarState
}) {
	return (
		<div className="min-w-0 space-y-4">
			{bank.monthError && (
				<ErrorWithRetry
					testId={HOME_BANK_TEST_IDS.monthError}
					retryTestId={HOME_BANK_TEST_IDS.retryMonth}
					retrying={bank.retryingMonth}
					onRetry={bank.retryMonth}
				>
					{bank.monthError}
				</ErrorWithRetry>
			)}
			<MonthLedger bank={bank} bar={bar} />
		</div>
	)
}
