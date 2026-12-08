import type { BankSubscription } from '@my-time/contracts'
import { useState } from 'react'
import { monthlyCostLabel } from '../lib/subscription-labels'
import { useSubscriptionsData } from './use-home-bank-subscriptions'
import { useSubscriptionActions } from './use-subscription-actions'
import type { SubscriptionFormTarget } from './use-subscription-form'

/**
 * Everything a layout's subscriptions section needs: the data (loaded on
 * its own, never holding up the page), the add/edit/restart form target,
 * cancel and delete, each after a confirmation. Layouts only decide how it looks;
 * `ui/subscription-dialogs.tsx` renders the form and the confirmation.
 */
export function useSubscriptions() {
	const data = useSubscriptionsData()
	const actions = useSubscriptionActions()

	const [formTarget, setFormTarget] = useState<SubscriptionFormTarget | null>(
		null,
	)
	const [cancelling, setCancelling] = useState<BankSubscription | null>(null)
	const [deleting, setDeleting] = useState<BankSubscription | null>(null)

	// The API sorts by next charge date.
	const active = data.subscriptions.filter((s) => s.active)
	const cancelled = data.subscriptions.filter((s) => !s.active)

	function confirmCancel() {
		if (cancelling) actions.cancel(cancelling.id)
		setCancelling(null)
	}

	function confirmDelete() {
		if (deleting) actions.remove(deleting.id)
		setDeleting(null)
	}

	return {
		status: data.status,
		retrying: data.retrying,
		retry: data.retry,
		accounts: data.accounts,
		categories: data.categories,
		active,
		cancelled,
		monthlyCost: data.monthlyCost,
		/** "≈ €31.00 / month", or null with nothing active. */
		costLabel: monthlyCostLabel(data.monthlyCost),
		accountOf: (subscription: BankSubscription) =>
			data.accounts.find((a) => a.id === subscription.accountId),
		formTarget,
		add: () => setFormTarget({ mode: 'add' }),
		edit: (subscription: BankSubscription) =>
			setFormTarget({ mode: 'edit', subscription }),
		restart: (subscription: BankSubscription) =>
			setFormTarget({ mode: 'restart', subscription }),
		closeForm: () => setFormTarget(null),
		cancelling,
		askToCancel: setCancelling,
		closeCancel: () => setCancelling(null),
		confirmCancel,
		deleting,
		askToDelete: setDeleting,
		closeDelete: () => setDeleting(null),
		confirmDelete,
		/** The id being cancelled or deleted. */
		pendingId: actions.pendingId,
		/** Why the latest cancel or delete failed. */
		actionError: actions.error,
	}
}

export type Subscriptions = ReturnType<typeof useSubscriptions>
