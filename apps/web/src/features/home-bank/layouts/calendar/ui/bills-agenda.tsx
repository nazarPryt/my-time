import type { BankSubscription } from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import { CalendarSearch, ChevronDown, Plus } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { formatMoney } from '../../../lib/format-money'
import { dueInLabel, scheduleLabel } from '../../../lib/subscription-labels'
import type { Subscriptions } from '../../../model/use-subscriptions'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import { SubscriptionMenu } from '../../../ui/subscription-menu'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

type Props = {
	subscriptions: Subscriptions
	/** Shows the bill's next charge day in the calendar above. */
	onShowDay: (date: string) => void
}

type ItemProps = {
	subscription: BankSubscription
	subscriptions: Subscriptions
	onShowDay: (date: string) => void
}

/** One stop on the timeline: the date on the left, a dot on the line, the bill's card on the right. */
function AgendaItem({ subscription, subscriptions, onShowDay }: ItemProps) {
	const date = parseISO(subscription.nextDueOn)
	const account = subscriptions.accountOf(subscription)

	return (
		<li
			data-testid={C.agendaItem(subscription.id)}
			data-due-soon={subscription.dueSoon || undefined}
			className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-3 pb-3 last:pb-0"
		>
			<span
				data-testid={C.agendaDate}
				className={cn(
					'flex flex-col items-center pt-1.5 leading-none text-muted-foreground',
					subscription.dueSoon && 'text-amber-600 dark:text-amber-400',
				)}
			>
				<span className="text-[10px] font-semibold tracking-wider uppercase">
					{format(date, 'EEE')}
				</span>
				<span className="text-lg font-semibold tabular-nums text-foreground">
					{format(date, 'd')}
				</span>
				<span className="text-[10px] font-semibold uppercase">
					{format(date, 'MMM')}
				</span>
			</span>
			<span
				aria-hidden
				className={cn(
					'absolute top-3 left-[50px] size-2.5 rounded-full border-2 border-card bg-blue-500 ring-1 ring-blue-500/40',
					subscription.dueSoon && 'bg-amber-500 ring-amber-500/40',
				)}
			/>
			<div className="ml-3 flex min-w-0 items-center gap-2 rounded-lg border border-border bg-foreground/[0.025] py-2 pr-1 pl-3">
				<div className="min-w-0 flex-1">
					<div className="flex items-baseline justify-between gap-2">
						<span
							data-testid={C.agendaName}
							className="truncate text-sm font-medium text-foreground"
						>
							{subscription.name}
						</span>
						<span
							data-testid={C.agendaAmount}
							className="shrink-0 text-sm font-semibold tabular-nums"
						>
							{formatMoney(subscription.amountMinor, subscription.currency)}
						</span>
					</div>
					<p className="truncate text-xs text-muted-foreground">
						{dueInLabel(subscription.daysUntilDue ?? 0)} ·{' '}
						{scheduleLabel(subscription.unit, subscription.every)}
						{account && ` · ${account.name}`}
					</p>
				</div>
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={C.agendaShowDay}
					aria-label={`Show ${format(date, 'd MMMM')} in the calendar`}
					onClick={() => onShowDay(subscription.nextDueOn)}
				>
					<CalendarSearch />
				</Button>
				<SubscriptionMenu
					subscription={subscription}
					subscriptions={subscriptions}
				/>
			</div>
		</li>
	)
}

function CancelledBills({ subscriptions }: { subscriptions: Subscriptions }) {
	const [open, setOpen] = useState(false)

	if (subscriptions.cancelled.length === 0) return null

	return (
		<div className="mt-2">
			<Button
				variant="ghost"
				size="sm"
				data-testid={C.cancelledBills}
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className="-ml-2 text-muted-foreground"
			>
				Cancelled ({subscriptions.cancelled.length})
				<ChevronDown
					className={cn('transition-transform', open && 'rotate-180')}
				/>
			</Button>
			{open && (
				<ul className="flex flex-wrap gap-2 pt-1">
					{subscriptions.cancelled.map((subscription) => (
						<li
							key={subscription.id}
							data-testid={C.agendaItem(subscription.id)}
							className="flex items-center gap-1.5 rounded-full border border-border py-0.5 pr-0.5 pl-3 text-[12.5px] text-muted-foreground"
						>
							<span className="line-through">{subscription.name}</span>
							<SubscriptionMenu
								subscription={subscription}
								subscriptions={subscriptions}
							/>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}

function AgendaBody({ subscriptions, onShowDay }: Props) {
	if (subscriptions.status === 'loading')
		return (
			<div data-testid={C.agendaLoading} className="space-y-3">
				<Skeleton className="h-12 w-full" />
				<Skeleton className="h-12 w-full" />
			</div>
		)
	if (subscriptions.status === 'error')
		return (
			<ErrorWithRetry
				testId={C.agendaError}
				retryTestId={C.agendaRetry}
				retrying={subscriptions.retrying}
				onRetry={subscriptions.retry}
			>
				Could not load your subscriptions.
			</ErrorWithRetry>
		)
	if (subscriptions.active.length === 0)
		return (
			<p data-testid={C.agendaEmpty} className="text-sm text-muted-foreground">
				No bills ahead. Add a subscription and its charges show up here and on
				the calendar.
			</p>
		)

	return (
		<ol className="relative before:absolute before:top-2 before:bottom-2 before:left-[54px] before:w-px before:bg-border">
			{subscriptions.active.map((subscription) => (
				<AgendaItem
					key={subscription.id}
					subscription={subscription}
					subscriptions={subscriptions}
					onShowDay={onShowDay}
				/>
			))}
		</ol>
	)
}

/** "Bills ahead": the next charge of every subscription on a timeline; the calendar marks the days. */
export function BillsAgenda({ subscriptions, onShowDay }: Props) {
	return (
		<section
			aria-labelledby="calendar-bills-title"
			data-testid={C.agenda}
			className="rounded-xl border border-border bg-card p-3.5 @2xl/cal:p-4"
		>
			<div className="mb-3 flex items-center justify-between gap-3">
				<div className="min-w-0">
					<h2
						id="calendar-bills-title"
						className="text-sm font-semibold text-foreground"
					>
						Bills ahead
					</h2>
					{subscriptions.costLabel && (
						<p
							data-testid={C.agendaCost}
							className="truncate text-xs text-muted-foreground tabular-nums"
						>
							{subscriptions.costLabel}
						</p>
					)}
				</div>
				<Button
					variant="outline"
					size="sm"
					data-testid={C.addBill}
					onClick={subscriptions.add}
				>
					<Plus />
					Add bill
				</Button>
			</div>
			<AgendaBody subscriptions={subscriptions} onShowDay={onShowDay} />
			<CancelledBills subscriptions={subscriptions} />
			{subscriptions.actionError && (
				<p
					data-testid={C.agendaActionError}
					role="alert"
					className="mt-2 text-sm text-destructive"
				>
					{subscriptions.actionError}
				</p>
			)}
		</section>
	)
}
