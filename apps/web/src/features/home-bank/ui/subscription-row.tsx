import type { BankAccount, BankSubscription } from '@my-time/contracts'
import { Pencil, RotateCcw, Trash2, XCircle } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { formatMoney } from '../lib/format-money'
import { formatDueDay, scheduleLabel } from '../lib/subscription-labels'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.subscriptions

type Props = {
	subscription: BankSubscription
	account: BankAccount | undefined
	busy: boolean
	onEdit: () => void
	onCancel: () => void
	onRestart: () => void
	onDelete: () => void
}

function RowActions({
	subscription,
	busy,
	onEdit,
	onCancel,
	onRestart,
	onDelete,
}: Omit<Props, 'account'>) {
	const name = subscription.name

	return (
		<div className="flex shrink-0 items-center gap-1">
			{subscription.active && (
				<>
					<Button
						size="icon-sm"
						variant="ghost"
						data-testid={T.edit}
						aria-label={`Edit ${name}`}
						title="Edit"
						disabled={busy}
						onClick={onEdit}
					>
						<Pencil />
					</Button>
					<Button
						size="icon-sm"
						variant="ghost"
						data-testid={T.cancel}
						aria-label={`Cancel ${name}`}
						title="Cancel: no more charges"
						disabled={busy}
						onClick={onCancel}
					>
						<XCircle />
					</Button>
				</>
			)}
			{!subscription.active && (
				<Button
					size="icon-sm"
					variant="ghost"
					data-testid={T.restart}
					aria-label={`Restart ${name}`}
					title="Restart"
					disabled={busy}
					onClick={onRestart}
				>
					<RotateCcw />
				</Button>
			)}
			<Button
				size="icon-sm"
				variant="ghost"
				data-testid={T.delete}
				aria-label={`Delete ${name}`}
				title="Delete"
				disabled={busy}
				onClick={onDelete}
				className="text-muted-foreground hover:text-destructive"
			>
				<Trash2 />
			</Button>
		</div>
	)
}

/** Name, amount, schedule, next charge and account; due within 7 days is highlighted. */
export function SubscriptionRow({ subscription, account, ...actions }: Props) {
	const { dueSoon } = subscription

	return (
		<li
			data-testid={T.row(subscription.id)}
			data-due-soon={dueSoon || undefined}
			className={cn(
				'flex items-center gap-3 rounded-lg border border-border px-3 py-2.5',
				dueSoon && 'border-amber-500/50 bg-amber-500/5',
				!subscription.active && 'opacity-70',
			)}
		>
			<div className="min-w-0 flex-1 space-y-0.5">
				<div className="flex items-center gap-2">
					<span
						data-testid={T.rowName}
						className="truncate text-sm font-medium text-foreground"
					>
						{subscription.name}
					</span>
					{dueSoon && (
						<Badge variant="warning" data-testid={T.rowDueSoon}>
							Due soon
						</Badge>
					)}
				</div>
				<p className="truncate text-xs text-muted-foreground">
					<span data-testid={T.rowSchedule}>
						{scheduleLabel(subscription.unit, subscription.every)}
					</span>
					{subscription.active && (
						<>
							{' · next '}
							<span data-testid={T.rowNextDue}>
								{formatDueDay(subscription.nextDueOn)}
							</span>
						</>
					)}
					{account && ` · ${account.name}`}
				</p>
			</div>
			<span
				data-testid={T.rowAmount}
				className="shrink-0 text-sm font-medium tabular-nums text-foreground"
			>
				{formatMoney(subscription.amountMinor, subscription.currency)}
			</span>
			<RowActions subscription={subscription} {...actions} />
		</li>
	)
}
