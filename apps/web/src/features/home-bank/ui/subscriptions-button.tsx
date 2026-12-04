import { Repeat } from 'lucide-react'
import { monthlyCostLabel } from '../lib/subscription-labels'
import { useHomeBankSubscriptions } from '../model/use-home-bank-subscriptions'
import { useSubscriptionsDialog } from '../model/use-subscriptions-dialog'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { SubscriptionsDialog } from './subscriptions-dialog'

/**
 * "Subscriptions: ≈ €25.00 / month" in the Home Bank header, for every
 * layout; opens the subscriptions dialog. Loads on its own, so it never
 * holds up the page.
 */
export function HomeBankSubscriptionsButton() {
	const subscriptions = useHomeBankSubscriptions()
	const dialog = useSubscriptionsDialog()

	const cost = subscriptions.data
		? monthlyCostLabel(subscriptions.data.monthlyCost)
		: null
	const label = cost ? `Subscriptions: ${cost}` : 'Subscriptions'

	return (
		<>
			<button
				type="button"
				data-testid={HOME_BANK_TEST_IDS.subscriptionsButton}
				aria-label={label}
				title={label}
				onClick={() => dialog.changeOpen(true)}
				className="flex h-8 min-w-0 max-w-[45vw] items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:max-w-none"
			>
				<Repeat size={14} aria-hidden className="shrink-0" />
				<span className="hidden sm:inline">
					{cost ? 'Subscriptions:' : 'Subscriptions'}
				</span>
				{cost && <span className="truncate tabular-nums">{cost}</span>}
			</button>
			<SubscriptionsDialog dialog={dialog} />
		</>
	)
}
