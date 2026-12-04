import { useState } from 'react'
import type { SubscriptionFormTarget } from './use-subscription-form'

/** The dialog shows the list, or the form for one target. */
export type SubscriptionsView = { mode: 'list' } | SubscriptionFormTarget

const LIST: SubscriptionsView = { mode: 'list' }

export function useSubscriptionsDialog() {
	const [open, setOpen] = useState(false)
	const [view, setView] = useState<SubscriptionsView>(LIST)

	/** Opening or closing always starts from the list. */
	function changeOpen(next: boolean) {
		setOpen(next)
		setView(LIST)
	}

	return {
		open,
		view,
		changeOpen,
		show: setView,
		showList: () => setView(LIST),
	}
}
