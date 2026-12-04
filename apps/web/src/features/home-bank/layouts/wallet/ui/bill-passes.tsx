import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/shared/ui/skeleton'
import type { Subscriptions } from '../../../model/use-subscriptions'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { BillPass } from './bill-pass'
import { Chip } from './chip'

type Props = { subscriptions: Subscriptions }

const STRIP =
	'-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 xl:mx-0 xl:px-0'

type PassesProps = Props & { showCancelled: boolean }

function Passes({ subscriptions, showCancelled }: PassesProps) {
	const shown = showCancelled
		? [...subscriptions.active, ...subscriptions.cancelled]
		: subscriptions.active

	if (subscriptions.status === 'loading')
		return (
			<div data-testid={W.passesLoading} className={STRIP}>
				<Skeleton className="h-[150px] w-[196px] shrink-0 rounded-2xl md:w-[220px]" />
				<Skeleton className="h-[150px] w-[196px] shrink-0 rounded-2xl md:w-[220px]" />
			</div>
		)
	if (subscriptions.status === 'error')
		return (
			<ErrorWithRetry
				testId={W.passesError}
				retryTestId={W.passesRetry}
				retrying={subscriptions.retrying}
				onRetry={subscriptions.retry}
			>
				Could not load your subscriptions.
			</ErrorWithRetry>
		)

	return (
		<div className={STRIP}>
			{shown.map((subscription, index) => (
				<BillPass
					key={subscription.id}
					subscription={subscription}
					account={subscriptions.accountOf(subscription)}
					index={index}
					subscriptions={subscriptions}
				/>
			))}
			<button
				type="button"
				data-testid={W.addPass}
				onClick={subscriptions.add}
				className="flex min-h-[150px] w-[150px] shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border px-3 text-center text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
			>
				<span className="grid size-9 place-items-center rounded-xl bg-muted">
					<Plus className="size-5" />
				</span>
				Add a bill
			</button>
		</div>
	)
}

/** "Upcoming bills": one pass per subscription to swipe through, soonest first. */
export function BillPasses({ subscriptions }: Props) {
	const [showCancelled, setShowCancelled] = useState(false)

	const cancelledCount = subscriptions.cancelled.length

	return (
		<section
			aria-labelledby="wallet-bills-title"
			data-testid={W.passes}
			className="mb-5"
		>
			<div className="mb-2.5 flex items-center gap-3">
				<div className="min-w-0 flex-1">
					<h2
						id="wallet-bills-title"
						className="text-[15px] font-semibold text-foreground"
					>
						Upcoming bills
					</h2>
					{subscriptions.costLabel && (
						<p
							data-testid={W.passesCost}
							className="truncate text-xs text-muted-foreground tabular-nums"
						>
							{subscriptions.costLabel}
						</p>
					)}
				</div>
				{cancelledCount > 0 && (
					<Chip
						data-testid={W.cancelledPasses}
						aria-pressed={showCancelled}
						onClick={() => setShowCancelled(!showCancelled)}
					>
						Cancelled ({cancelledCount})
					</Chip>
				)}
			</div>
			<Passes subscriptions={subscriptions} showCancelled={showCancelled} />
			{subscriptions.actionError && (
				<p
					data-testid={W.passesActionError}
					role="alert"
					className="mt-2 text-sm text-destructive"
				>
					{subscriptions.actionError}
				</p>
			)}
		</section>
	)
}
