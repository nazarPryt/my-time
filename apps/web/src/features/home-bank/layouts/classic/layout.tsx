import { useDeleteActions } from '../../model/use-delete-actions'
import { useHomeBankDialogs } from '../../model/use-home-bank-dialogs'
import { useSubscriptions } from '../../model/use-subscriptions'
import { SubscriptionDialogs } from '../../ui/subscription-dialogs'
import type { HomeBankLayoutProps } from '../layout-contract'
import { HomeBankDialogs } from './home-bank-dialogs'
import { HomeBankOverview } from './home-bank-overview'

/** The first Home Bank page: account cards, subscription cards, the month's totals, one list, and dialogs. */
export function Layout({ bank }: HomeBankLayoutProps) {
	const deletes = useDeleteActions()
	const dialogs = useHomeBankDialogs()
	const subscriptions = useSubscriptions()

	return (
		<div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
			<HomeBankOverview
				bank={bank}
				deletes={deletes}
				dialogs={dialogs}
				subscriptions={subscriptions}
			/>
			<HomeBankDialogs bank={bank} deletes={deletes} dialogs={dialogs} />
			<SubscriptionDialogs subscriptions={subscriptions} />
		</div>
	)
}
