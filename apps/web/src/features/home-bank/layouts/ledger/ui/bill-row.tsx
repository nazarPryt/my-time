import type { BankAccount, BankSubscription } from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import { Pencil, RotateCcw, Trash2, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { formatMoney } from '../../../lib/format-money'
import { scheduleLabel } from '../../../lib/subscription-labels'
import type { Subscriptions } from '../../../model/use-subscriptions'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	subscription: BankSubscription
	account: BankAccount | undefined
	subscriptions: Subscriptions
}

const ACTION =
	'size-7 text-muted-foreground focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100'

/** The next charge as a tear-off stub: month on top, day below; amber when due soon. */
function DateStub({ subscription }: { subscription: BankSubscription }) {
	const date = parseISO(subscription.nextDueOn)

	return (
		<span
			data-testid={T.billDay}
			aria-hidden
			className={cn(
				'flex w-10 shrink-0 flex-col items-center rounded-[9px] border border-border bg-muted/60 py-1 leading-none',
				subscription.dueSoon &&
					'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300',
				!subscription.active && 'opacity-50',
			)}
		>
			<span className="text-[9.5px] font-semibold tracking-wider uppercase">
				{format(date, 'MMM')}
			</span>
			<span className="text-base font-semibold tabular-nums">
				{format(date, 'd')}
			</span>
		</span>
	)
}

function BillActions({ subscription, subscriptions }: Omit<Props, 'account'>) {
	const busy = subscriptions.pendingId === subscription.id
	const { name } = subscription

	return (
		<span className="flex shrink-0">
			{subscription.active && (
				<>
					<Button
						variant="ghost"
						size="icon-sm"
						data-testid={T.billEdit}
						aria-label={`Edit ${name}`}
						disabled={busy}
						onClick={() => subscriptions.edit(subscription)}
						className={ACTION}
					>
						<Pencil />
					</Button>
					<Button
						variant="ghost"
						size="icon-sm"
						data-testid={T.billCancel}
						aria-label={`Cancel ${name}`}
						disabled={busy}
						onClick={() => subscriptions.askToCancel(subscription)}
						className={ACTION}
					>
						<XCircle />
					</Button>
				</>
			)}
			{!subscription.active && (
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={T.billRestart}
					aria-label={`Restart ${name}`}
					disabled={busy}
					onClick={() => subscriptions.restart(subscription)}
					className={ACTION}
				>
					<RotateCcw />
				</Button>
			)}
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={T.billDelete}
				aria-label={`Delete ${name}`}
				disabled={busy}
				onClick={() => subscriptions.askToDelete(subscription)}
				className={cn(ACTION, 'hover:text-destructive')}
			>
				<Trash2 />
			</Button>
		</span>
	)
}

/** One bill as a ledger line: date stub, name and schedule, amount, quiet actions. */
export function BillRow({ subscription, account, subscriptions }: Props) {
	const accountName = account ? ` · ${account.name}` : ''

	return (
		<li
			data-testid={T.bill(subscription.id)}
			data-due-soon={subscription.dueSoon || undefined}
			className="group flex items-center gap-2.5 rounded-[10px] py-1.5 pr-1 pl-2.5 hover:bg-foreground/[0.035]"
		>
			<DateStub subscription={subscription} />
			<div className="min-w-0 flex-1">
				<div data-testid={T.billName} className="truncate font-medium">
					{subscription.name}
				</div>
				<div
					data-testid={T.billMeta}
					className="truncate text-xs text-muted-foreground"
				>
					{subscription.active
						? scheduleLabel(subscription.unit, subscription.every)
						: 'Cancelled'}
					{accountName}
				</div>
			</div>
			<span
				data-testid={T.billAmount}
				className={cn(
					'font-semibold tabular-nums',
					!subscription.active && 'text-muted-foreground line-through',
				)}
			>
				−{formatMoney(subscription.amountMinor, subscription.currency)}
			</span>
			<BillActions subscription={subscription} subscriptions={subscriptions} />
		</li>
	)
}
