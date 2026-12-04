import { ChevronDown, Plus, Repeat } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { formatMoney } from '../../../lib/format-money'
import { formatShortDay, scheduleLabel } from '../../../lib/subscription-labels'
import type { Subscriptions } from '../../../model/use-subscriptions'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import { SubscriptionMenu } from '../../../ui/subscription-menu'
import {
	type SubscriptionShare,
	type SubscriptionShares,
	subscriptionShares,
} from '../lib/subscription-shares'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

type Props = { subscriptions: Subscriptions }

const PERCENT = new Intl.NumberFormat(undefined, {
	style: 'percent',
	maximumFractionDigits: 0,
})

function Total({ shares }: { shares: SubscriptionShares }) {
	if (!shares.main)
		return (
			<p
				data-testid={I.subscriptionsEmpty}
				className="mt-1 text-sm text-muted-foreground"
			>
				Add your repeating bills to see what they cost you each month.
			</p>
		)

	return (
		<>
			<p
				data-testid={I.subscriptionsTotal}
				className="mt-1 text-[26px] font-semibold tracking-[-0.02em] text-foreground"
			>
				≈ {formatMoney(shares.main.amountMinor, shares.main.currency)}
				<span className="ml-1 text-sm font-normal text-muted-foreground">
					/ month
				</span>
			</p>
			{shares.others.map((other) => (
				<p
					key={other.currency}
					data-testid={I.subscriptionsOther}
					className="text-[12.5px] text-muted-foreground"
				>
					+ {formatMoney(other.amountMinor, other.currency)} in {other.currency}
				</p>
			))}
		</>
	)
}

/** One bar, a segment per subscription in the main currency, as wide as its share. */
function ShareBar({ bar }: { bar: SubscriptionShare[] }) {
	if (bar.length === 0) return null

	return (
		<div
			data-testid={I.subscriptionsBar}
			aria-hidden
			className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted"
		>
			{bar.map((row) => (
				<span
					key={row.subscription.id}
					className="h-full first:rounded-l-full last:rounded-r-full"
					style={{ width: `${row.share * 100}%`, background: row.color }}
				/>
			))}
		</div>
	)
}

function ShareRow({
	row,
	subscriptions,
}: {
	row: SubscriptionShare
	subscriptions: Subscriptions
}) {
	const { subscription } = row
	const account = subscriptions.accountOf(subscription)

	return (
		<li
			data-testid={I.subscription(subscription.id)}
			data-due-soon={subscription.dueSoon || undefined}
			className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2.5 rounded-[9px] py-1.5 pr-0.5 pl-2.5 hover:bg-muted/40"
		>
			<span
				aria-hidden
				className="size-2.5 rounded-full"
				style={{ background: row.color }}
			/>
			<span className="min-w-0">
				<span className="block truncate text-sm font-medium text-foreground">
					{subscription.name}
				</span>
				<span
					data-testid={I.subscriptionDetail}
					className={cn(
						'block truncate text-xs text-muted-foreground',
						subscription.dueSoon && 'text-amber-600 dark:text-amber-400',
					)}
				>
					{formatMoney(subscription.amountMinor, subscription.currency)}{' '}
					{scheduleLabel(subscription.unit, subscription.every).toLowerCase()}
					{' · next '}
					{formatShortDay(subscription.nextDueOn)}
					{account && ` · ${account.name}`}
				</span>
			</span>
			<span className="text-right">
				<span
					data-testid={I.subscriptionMonthly}
					className="block text-sm font-semibold tabular-nums text-foreground"
				>
					{formatMoney(subscription.monthlyCostMinor, subscription.currency)}
				</span>
				<span
					data-testid={I.subscriptionShare}
					className="block text-[11px] text-muted-foreground tabular-nums"
				>
					{PERCENT.format(row.share)}
				</span>
			</span>
			<SubscriptionMenu
				subscription={subscription}
				subscriptions={subscriptions}
			/>
		</li>
	)
}

function CancelledRows({ subscriptions }: Props) {
	const [open, setOpen] = useState(false)

	if (subscriptions.cancelled.length === 0) return null

	return (
		<>
			<Button
				variant="ghost"
				size="sm"
				data-testid={I.cancelledSubscriptions}
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className="-ml-2.5 self-start text-muted-foreground"
			>
				Cancelled ({subscriptions.cancelled.length})
				<ChevronDown
					className={cn('transition-transform', open && 'rotate-180')}
				/>
			</Button>
			{open && (
				<ul className="-mx-2.5 space-y-0.5">
					{subscriptions.cancelled.map((subscription) => (
						<li
							key={subscription.id}
							data-testid={I.subscription(subscription.id)}
							className="flex items-center gap-2.5 rounded-[9px] py-1 pr-0.5 pl-2.5 text-sm text-muted-foreground"
						>
							<span className="min-w-0 flex-1 truncate line-through">
								{subscription.name}
							</span>
							<span className="tabular-nums">
								{formatMoney(subscription.amountMinor, subscription.currency)}
							</span>
							<SubscriptionMenu
								subscription={subscription}
								subscriptions={subscriptions}
							/>
						</li>
					))}
				</ul>
			)}
		</>
	)
}

function SubscriptionsBody({ subscriptions }: Props) {
	const shares = subscriptionShares(
		subscriptions.active,
		subscriptions.monthlyCost,
	)

	if (subscriptions.status === 'loading')
		return (
			<div data-testid={I.subscriptionsLoading} className="mt-2 space-y-2">
				<Skeleton className="h-8 w-32" />
				<Skeleton className="h-2.5 w-full rounded-full" />
				<Skeleton className="h-10 w-full" />
			</div>
		)
	if (subscriptions.status === 'error')
		return (
			<div className="mt-2">
				<ErrorWithRetry
					testId={I.subscriptionsError}
					retryTestId={I.subscriptionsRetry}
					retrying={subscriptions.retrying}
					onRetry={subscriptions.retry}
				>
					Could not load your subscriptions.
				</ErrorWithRetry>
			</div>
		)

	return (
		<>
			<Total shares={shares} />
			<ShareBar bar={shares.bar} />
			{shares.rows.length > 0 && (
				<ul className="-mx-2.5 mt-3 space-y-0.5">
					{shares.rows.map((row) => (
						<ShareRow
							key={row.subscription.id}
							row={row}
							subscriptions={subscriptions}
						/>
					))}
				</ul>
			)}
			<Button
				variant="ghost"
				size="sm"
				data-testid={I.addSubscription}
				onClick={subscriptions.add}
				className="mt-2 -ml-2.5 self-start text-muted-foreground"
			>
				<Plus />
				New subscription
			</Button>
			<CancelledRows subscriptions={subscriptions} />
		</>
	)
}

/** What repeating bills cost per month, and each one's share of it. */
export function SubscriptionsCard({ subscriptions }: Props) {
	return (
		<Card
			data-testid={I.subscriptions}
			aria-label="Subscriptions"
			className="gap-0 rounded-2xl p-4 sm:p-4.5"
		>
			<p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
				<Repeat className="size-3.5" aria-hidden />
				Subscriptions per month
			</p>
			<SubscriptionsBody subscriptions={subscriptions} />
			{subscriptions.actionError && (
				<p
					data-testid={I.subscriptionsActionError}
					role="alert"
					className="mt-2 text-sm text-destructive"
				>
					{subscriptions.actionError}
				</p>
			)}
		</Card>
	)
}
