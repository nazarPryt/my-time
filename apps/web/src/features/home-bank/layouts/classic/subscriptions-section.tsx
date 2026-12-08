import { ChevronRight, Plus } from 'lucide-react'
import { Skeleton } from '@/shared/ui/skeleton'
import type { Subscriptions } from '../../model/use-subscriptions'
import { ErrorWithRetry } from '../../ui/error-with-retry'
import { SubscriptionCard } from './subscription-card'
import { CLASSIC_TEST_IDS as C } from './test-ids'

const GRID = 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'

type Props = { subscriptions: Subscriptions }

function SubscriptionCards({ subscriptions }: Props) {
	if (subscriptions.status === 'loading')
		return (
			<div data-testid={C.subscriptionsLoading} className={GRID}>
				<Skeleton className="h-32 rounded-xl" />
				<Skeleton className="h-32 rounded-xl" />
			</div>
		)
	if (subscriptions.status === 'error')
		return (
			<ErrorWithRetry
				testId={C.subscriptionsError}
				retryTestId={C.subscriptionsRetry}
				retrying={subscriptions.retrying}
				onRetry={subscriptions.retry}
			>
				Could not load your subscriptions.
			</ErrorWithRetry>
		)

	return (
		<>
			<div className={GRID}>
				{subscriptions.active.map((subscription) => (
					<SubscriptionCard
						key={subscription.id}
						subscription={subscription}
						account={subscriptions.accountOf(subscription)}
						subscriptions={subscriptions}
					/>
				))}
				<button
					type="button"
					data-testid={C.addSubscription}
					onClick={subscriptions.add}
					className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border px-4 text-sm text-muted-foreground transition-colors outline-none hover:bg-muted/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:min-h-32"
				>
					<span className="flex items-center gap-2">
						<Plus className="size-4" />
						New subscription
					</span>
					{subscriptions.active.length === 0 && (
						<span className="text-xs">
							Internet, phone, rent: recorded on each due date.
						</span>
					)}
				</button>
			</div>
			{subscriptions.cancelled.length > 0 && (
				<details className="group">
					<summary
						data-testid={C.cancelledToggle}
						className="flex w-fit cursor-pointer list-none items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden"
					>
						<ChevronRight
							aria-hidden
							className="size-4 transition-transform group-open:rotate-90"
						/>
						Cancelled ({subscriptions.cancelled.length})
					</summary>
					<div className={`${GRID} mt-3`}>
						{subscriptions.cancelled.map((subscription) => (
							<SubscriptionCard
								key={subscription.id}
								subscription={subscription}
								account={subscriptions.accountOf(subscription)}
								subscriptions={subscriptions}
							/>
						))}
					</div>
				</details>
			)}
		</>
	)
}

/** "Subscriptions" between the account cards and the month: one card per bill. */
export function SubscriptionsSection({ subscriptions }: Props) {
	return (
		<section
			aria-labelledby="classic-subscriptions-title"
			data-testid={C.subscriptions}
			className="space-y-3"
		>
			<div className="flex items-baseline justify-between gap-3">
				<h2
					id="classic-subscriptions-title"
					className="text-sm font-semibold text-foreground"
				>
					Subscriptions
				</h2>
				{subscriptions.costLabel && (
					<span
						data-testid={C.subscriptionsCost}
						className="truncate text-sm text-muted-foreground tabular-nums"
					>
						{subscriptions.costLabel}
					</span>
				)}
			</div>
			<SubscriptionCards subscriptions={subscriptions} />
			{subscriptions.actionError && (
				<p
					data-testid={C.subscriptionsActionError}
					role="alert"
					className="text-sm text-destructive"
				>
					{subscriptions.actionError}
				</p>
			)}
		</section>
	)
}
