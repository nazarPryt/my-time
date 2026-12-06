import type { BankSubscription } from '@my-time/contracts'
import {
	MoreHorizontal,
	Pencil,
	RotateCcw,
	Trash2,
	XCircle,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/shared/ui/button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import type { Subscriptions } from '../model/use-subscriptions'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.subscriptionMenu

type Props = {
	subscription: BankSubscription
	subscriptions: Subscriptions
	/** Replaces the "…" button, e.g. a button styled for a coloured card. */
	trigger?: ReactNode
}

/** Edit and cancel an active subscription, restart a cancelled one, delete either. */
export function SubscriptionMenu({
	subscription,
	subscriptions,
	trigger,
}: Props) {
	const busy = subscriptions.pendingId === subscription.id

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild disabled={busy}>
				{trigger ?? (
					<Button
						variant="ghost"
						size="icon-sm"
						data-testid={T.trigger}
						aria-label={`Options for ${subscription.name}`}
					>
						<MoreHorizontal />
					</Button>
				)}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-auto">
				{subscription.active && (
					<>
						<DropdownMenuItem
							data-testid={T.edit}
							onSelect={() => subscriptions.edit(subscription)}
						>
							<Pencil />
							Edit
						</DropdownMenuItem>
						<DropdownMenuItem
							data-testid={T.cancel}
							onSelect={() => subscriptions.askToCancel(subscription)}
						>
							<XCircle />
							Cancel subscription
						</DropdownMenuItem>
					</>
				)}
				{!subscription.active && (
					<DropdownMenuItem
						data-testid={T.restart}
						onSelect={() => subscriptions.restart(subscription)}
					>
						<RotateCcw />
						Restart
					</DropdownMenuItem>
				)}
				<DropdownMenuItem
					data-testid={T.delete}
					variant="destructive"
					onSelect={() => subscriptions.askToDelete(subscription)}
				>
					<Trash2 />
					Delete
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
