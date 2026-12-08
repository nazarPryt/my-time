import type { BankTransaction } from '@my-time/contracts'
import { useAccountTimeZone } from '@/shared/lib/account'
import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { groupByDay } from '../../../lib/group-by-day'
import { formatMonth, todayIso } from '../../../lib/month'
import type { HomeBank } from '../../../model/use-home-bank'
import type { Ledger } from '../model/use-ledger'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { DayGroup } from './day-group'

type Props = {
	bank: HomeBank
	ledger: Ledger
	/** The month's transactions that pass the search and the filter. */
	shown: BankTransaction[]
}

const SKELETON_ROWS = ['w-2/5', 'w-1/3', 'w-1/2', 'w-1/4'] as const

function ListSkeleton() {
	return (
		<SkeletonStatus
			label="Loading the month…"
			data-testid={T.monthLoading}
			className="space-y-1 px-4 py-3"
		>
			{SKELETON_ROWS.map((width) => (
				<div key={width} className="flex items-center gap-3 py-2">
					<Skeleton className="size-9 shrink-0 rounded-[10px]" />
					<div className="flex-1 space-y-2">
						<Skeleton className={`h-3.5 ${width}`} />
						<Skeleton className="h-3 w-24" />
					</div>
					<Skeleton className="h-4 w-16" />
				</div>
			))}
		</SkeletonStatus>
	)
}

function EmptyMonth({ month, wide }: { month: string; wide: boolean }) {
	return (
		<div
			data-testid={T.empty}
			className="px-5 py-12 text-center text-sm text-muted-foreground"
		>
			<p>Nothing recorded in {formatMonth(month)} yet.</p>
			<p className="mt-1 text-xs">
				{wide
					? 'Type an amount on the right to add the first one.'
					: 'Tap Expense or Income below to add the first one.'}
			</p>
		</div>
	)
}

export function TransactionsContent({ bank, ledger, shown }: Props) {
	const timeZone = useAccountTimeZone()

	if (bank.monthLoading) return <ListSkeleton />
	if (!bank.transactions) return null
	if (bank.transactions.length === 0)
		return <EmptyMonth month={bank.month} wide={ledger.wide} />
	if (shown.length === 0) {
		return (
			<p
				data-testid={T.noMatch}
				className="px-5 py-12 text-center text-sm text-muted-foreground"
			>
				Nothing matches.
			</p>
		)
	}

	const today = todayIso(timeZone)

	return (
		<div className="pb-2">
			{groupByDay(shown, bank.accounts).map((group) => (
				<DayGroup
					key={group.day}
					group={group}
					today={today}
					accounts={bank.accounts}
					categories={bank.categories}
					editingId={ledger.editingId}
					flashId={ledger.flashId}
					onEdit={ledger.edit}
					onDelete={ledger.remove}
				/>
			))}
		</div>
	)
}
