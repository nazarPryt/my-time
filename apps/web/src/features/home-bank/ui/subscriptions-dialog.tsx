import { ArrowLeft } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import { Skeleton } from '@/shared/ui/skeleton'
import { ERRORS } from '../model/error-messages'
import { useSubscriptionsDialogData } from '../model/use-home-bank-subscriptions'
import type {
	SubscriptionsView,
	useSubscriptionsDialog,
} from '../model/use-subscriptions-dialog'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { ErrorWithRetry } from './error-with-retry'
import { SubscriptionForm } from './subscription-form'
import { SubscriptionList } from './subscription-list'

const T = HOME_BANK_TEST_IDS.subscriptions

const TITLES: Record<SubscriptionsView['mode'], string> = {
	list: 'Subscriptions',
	add: 'Add subscription',
	edit: 'Edit subscription',
	restart: 'Restart subscription',
}

type DialogState = ReturnType<typeof useSubscriptionsDialog>

function SubscriptionsSkeleton() {
	return (
		<div data-testid={T.loading} className="space-y-2">
			<Skeleton className="h-5 w-40" />
			<Skeleton className="h-14 w-full" />
			<Skeleton className="h-14 w-full" />
		</div>
	)
}

function SubscriptionsDialogBody({ dialog }: { dialog: DialogState }) {
	const data = useSubscriptionsDialogData()

	const { view } = dialog

	if (data.status === 'loading') return <SubscriptionsSkeleton />
	if (data.status === 'error')
		return (
			<ErrorWithRetry
				testId={T.error}
				retryTestId={T.retry}
				retrying={data.retrying}
				onRetry={data.retry}
			>
				{ERRORS.subscriptions}
			</ErrorWithRetry>
		)
	if (view.mode === 'list')
		return <SubscriptionList data={data} onOpenForm={dialog.show} />
	return (
		<div className="space-y-4">
			<Button
				size="sm"
				variant="ghost"
				data-testid={T.back}
				onClick={dialog.showList}
				className="-ml-2"
			>
				<ArrowLeft />
				All subscriptions
			</Button>
			<SubscriptionForm
				target={view}
				accounts={data.accounts}
				categories={data.categories}
				onSaved={dialog.showList}
			/>
		</div>
	)
}

/** The list, or the add/edit/restart form, in one dialog. */
export function SubscriptionsDialog({ dialog }: { dialog: DialogState }) {
	return (
		<Dialog open={dialog.open} onOpenChange={dialog.changeOpen}>
			<DialogContent
				data-testid={HOME_BANK_TEST_IDS.subscriptionsDialog}
				className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
			>
				<DialogHeader>
					<DialogTitle>{TITLES[dialog.view.mode]}</DialogTitle>
					<DialogDescription className="sr-only">
						Repeating bills Home Bank records on each due date.
					</DialogDescription>
				</DialogHeader>
				<SubscriptionsDialogBody dialog={dialog} />
			</DialogContent>
		</Dialog>
	)
}
