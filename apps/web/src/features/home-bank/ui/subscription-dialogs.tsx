import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import type { SubscriptionFormTarget } from '../model/use-subscription-form'
import type { Subscriptions } from '../model/use-subscriptions'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { SubscriptionForm } from './subscription-form'

const TITLES: Record<SubscriptionFormTarget['mode'], string> = {
	add: 'Add subscription',
	edit: 'Edit subscription',
	restart: 'Restart subscription',
}

/** The add/edit/restart form and the cancel and delete confirmations, the same in every layout. */
export function SubscriptionDialogs({
	subscriptions,
}: {
	subscriptions: Subscriptions
}) {
	const target = subscriptions.formTarget
	const cancelling = subscriptions.cancelling
	const deleting = subscriptions.deleting

	return (
		<>
			<Dialog
				open={target !== null}
				onOpenChange={(open) => !open && subscriptions.closeForm()}
			>
				<DialogContent
					data-testid={HOME_BANK_TEST_IDS.subscriptionDialog}
					className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
				>
					<DialogHeader>
						<DialogTitle>{target ? TITLES[target.mode] : ''}</DialogTitle>
						<DialogDescription className="sr-only">
							A repeating bill Home Bank records on each due date.
						</DialogDescription>
					</DialogHeader>
					{/* The content unmounts on close, so every open starts a fresh form. */}
					{target && (
						<SubscriptionForm
							target={target}
							accounts={subscriptions.accounts}
							categories={subscriptions.categories}
							onSaved={subscriptions.closeForm}
						/>
					)}
				</DialogContent>
			</Dialog>
			<ConfirmDialog
				open={cancelling !== null}
				onOpenChange={(open) => !open && subscriptions.closeCancel()}
				title={`Cancel ${cancelling?.name ?? 'subscription'}?`}
				description="It won't be charged again and moves to the cancelled list. You can restart it later."
				confirmLabel="Cancel subscription"
				cancelLabel="Keep it"
				variant="destructive"
				onConfirm={subscriptions.confirmCancel}
			/>
			<ConfirmDialog
				open={deleting !== null}
				onOpenChange={(open) => !open && subscriptions.closeDelete()}
				title={`Delete ${deleting?.name ?? 'subscription'}?`}
				description="It won't be charged again. Bills it already recorded stay in your transactions."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={subscriptions.confirmDelete}
			/>
		</>
	)
}
