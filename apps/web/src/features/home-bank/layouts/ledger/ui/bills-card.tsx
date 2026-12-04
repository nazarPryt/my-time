import { ChevronDown, Plus } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import type { Subscriptions } from '../../../model/use-subscriptions'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { BillRow } from './bill-row'

type Props = { subscriptions: Subscriptions }

function BillRows({ subscriptions }: Props) {
	const [showCancelled, setShowCancelled] = useState(false)

	const { cancelled } = subscriptions

	if (subscriptions.status === 'loading')
		return (
			<div data-testid={T.billsLoading} className="space-y-1.5 px-2.5 py-1">
				<Skeleton className="h-10 w-full" />
				<Skeleton className="h-10 w-full" />
			</div>
		)
	if (subscriptions.status === 'error')
		return (
			<div className="px-3 py-2">
				<ErrorWithRetry
					testId={T.billsError}
					retryTestId={T.billsRetry}
					retrying={subscriptions.retrying}
					onRetry={subscriptions.retry}
				>
					Could not load your subscriptions.
				</ErrorWithRetry>
			</div>
		)

	return (
		<>
			{subscriptions.active.length === 0 && (
				<p
					data-testid={T.billsEmpty}
					className="px-3 py-1.5 text-sm text-muted-foreground"
				>
					No repeating bills yet.
				</p>
			)}
			<ul>
				{subscriptions.active.map((subscription) => (
					<BillRow
						key={subscription.id}
						subscription={subscription}
						account={subscriptions.accountOf(subscription)}
						subscriptions={subscriptions}
					/>
				))}
				{showCancelled &&
					cancelled.map((subscription) => (
						<BillRow
							key={subscription.id}
							subscription={subscription}
							account={subscriptions.accountOf(subscription)}
							subscriptions={subscriptions}
						/>
					))}
			</ul>
			<div className="mx-1.5 mt-1 flex items-center justify-between gap-2">
				<Button
					variant="ghost"
					size="sm"
					data-testid={T.addBill}
					onClick={subscriptions.add}
					className="text-muted-foreground"
				>
					<Plus />
					New bill
				</Button>
				{cancelled.length > 0 && (
					<Button
						variant="ghost"
						size="sm"
						data-testid={T.cancelledBills}
						aria-expanded={showCancelled}
						onClick={() => setShowCancelled(!showCancelled)}
						className="text-muted-foreground"
					>
						Cancelled ({cancelled.length})
						<ChevronDown
							className={cn(
								'transition-transform',
								showCancelled && 'rotate-180',
							)}
						/>
					</Button>
				)}
			</div>
		</>
	)
}

/** Repeating bills under the accounts: next charge first, like the ledger above. */
export function BillsCard({ subscriptions }: Props) {
	return (
		<section
			aria-label="Subscriptions"
			data-testid={T.bills}
			className="rounded-xl bg-card p-1.5 pb-2 ring-1 ring-foreground/10"
		>
			<div className="flex items-center justify-between gap-3 px-3 pt-2.5 pb-1.5">
				<h2 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
					Subscriptions
				</h2>
				{subscriptions.costLabel && (
					<span
						data-testid={T.billsCost}
						className="truncate text-xs text-muted-foreground tabular-nums"
					>
						{subscriptions.costLabel}
					</span>
				)}
			</div>
			<BillRows subscriptions={subscriptions} />
			{subscriptions.actionError && (
				<p
					data-testid={T.billsActionError}
					role="alert"
					className="px-3 pt-1 text-sm text-destructive"
				>
					{subscriptions.actionError}
				</p>
			)}
		</section>
	)
}
