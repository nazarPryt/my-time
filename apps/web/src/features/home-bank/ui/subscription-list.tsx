import type { BankSubscription } from '@my-time/contracts'
import { ChevronRight, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { monthlyCostLabel } from '../lib/subscription-labels'
import type { SubscriptionsDialogData } from '../model/use-home-bank-subscriptions'
import { useSubscriptionActions } from '../model/use-subscription-actions'
import type { SubscriptionFormTarget } from '../model/use-subscription-form'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { SubscriptionRow } from './subscription-row'

const T = HOME_BANK_TEST_IDS.subscriptions

type Props = {
	data: SubscriptionsDialogData
	onOpenForm: (target: SubscriptionFormTarget) => void
}

type RowsProps = {
	subscriptions: BankSubscription[]
	data: SubscriptionsDialogData
	pendingId: string | null
	onOpenForm: (target: SubscriptionFormTarget) => void
	onCancel: (id: string) => void
	onDelete: (subscription: BankSubscription) => void
}

function SubscriptionRows({
	subscriptions,
	data,
	pendingId,
	onOpenForm,
	onCancel,
	onDelete,
}: RowsProps) {
	return subscriptions.map((subscription) => (
		<SubscriptionRow
			key={subscription.id}
			subscription={subscription}
			account={data.accounts.find((a) => a.id === subscription.accountId)}
			busy={pendingId === subscription.id}
			onEdit={() => onOpenForm({ mode: 'edit', subscription })}
			onCancel={() => onCancel(subscription.id)}
			onRestart={() => onOpenForm({ mode: 'restart', subscription })}
			onDelete={() => onDelete(subscription)}
		/>
	))
}

/** Active subscriptions by next charge, then the collapsed "Cancelled" list. */
export function SubscriptionList({ data, onOpenForm }: Props) {
	const actions = useSubscriptionActions()

	const [deleting, setDeleting] = useState<BankSubscription | null>(null)

	// The API sorts by next charge date.
	const active = data.subscriptions.filter((s) => s.active)
	const cancelled = data.subscriptions.filter((s) => !s.active)
	const cost = monthlyCostLabel(data.monthlyCost)
	const rowProps = {
		data,
		pendingId: actions.pendingId,
		onOpenForm,
		onCancel: actions.cancel,
		onDelete: setDeleting,
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between gap-3">
				<p
					data-testid={T.monthlyCost}
					className="text-sm text-muted-foreground tabular-nums"
				>
					{cost ?? 'No active subscriptions'}
				</p>
				<Button
					size="sm"
					data-testid={T.add}
					disabled={data.accounts.length === 0}
					onClick={() => onOpenForm({ mode: 'add' })}
				>
					<Plus />
					Add
				</Button>
			</div>

			{data.accounts.length === 0 && (
				<p className="text-sm text-muted-foreground">
					Create an account first: a subscription is paid from one.
				</p>
			)}

			{active.length === 0 && data.accounts.length > 0 && (
				<p data-testid={T.empty} className="text-sm text-muted-foreground">
					Set up a repeating bill once, such as internet, phone or rent, and
					Home Bank records it on each due date.
				</p>
			)}

			{active.length > 0 && (
				<ul data-testid={T.list} className="space-y-2">
					<SubscriptionRows subscriptions={active} {...rowProps} />
				</ul>
			)}

			{actions.error && (
				<p
					data-testid={T.actionError}
					role="alert"
					className="text-sm text-destructive"
				>
					{actions.error}
				</p>
			)}

			{cancelled.length > 0 && (
				<details data-testid={T.cancelled} className="group space-y-2">
					<summary
						data-testid={T.cancelledToggle}
						className="flex cursor-pointer list-none items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden"
					>
						<ChevronRight
							size={14}
							aria-hidden
							className="transition-transform group-open:rotate-90"
						/>
						Cancelled ({cancelled.length})
					</summary>
					<ul className="mt-2 space-y-2">
						<SubscriptionRows subscriptions={cancelled} {...rowProps} />
					</ul>
				</details>
			)}

			<ConfirmDialog
				open={deleting !== null}
				onOpenChange={(open) => !open && setDeleting(null)}
				title={`Delete ${deleting?.name ?? 'subscription'}?`}
				description="It won't be charged again. Bills it already recorded stay in your transactions."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deleting) actions.remove(deleting.id)
					setDeleting(null)
				}}
			/>
		</div>
	)
}
