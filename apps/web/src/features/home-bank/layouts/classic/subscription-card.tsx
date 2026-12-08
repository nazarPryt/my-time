import type { BankAccount, BankSubscription } from '@my-time/contracts'
import { CalendarClock } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/shared/ui/card'
import { formatMoney } from '../../lib/format-money'
import {
	dueInLabel,
	formatDueDay,
	scheduleLabel,
} from '../../lib/subscription-labels'
import type { Subscriptions } from '../../model/use-subscriptions'
import { SubscriptionMenu } from '../../ui/subscription-menu'
import { CLASSIC_TEST_IDS as C } from './test-ids'

type Props = {
	subscription: BankSubscription
	account: BankAccount | undefined
	subscriptions: Subscriptions
}

function NextCharge({ subscription }: { subscription: BankSubscription }) {
	if (!subscription.active) return <Badge variant="secondary">Cancelled</Badge>

	return (
		<span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
			<CalendarClock className="size-4 shrink-0" aria-hidden />
			<span data-testid={C.subscriptionNextDue}>
				{formatDueDay(subscription.nextDueOn)}
			</span>
			{subscription.dueSoon && (
				<Badge variant="warning" data-testid={C.subscriptionDueSoon}>
					{dueInLabel(subscription.daysUntilDue ?? 0)}
				</Badge>
			)}
		</span>
	)
}

/** One subscription as a card, like the account cards above it. */
export function SubscriptionCard({
	subscription,
	account,
	subscriptions,
}: Props) {
	return (
		<Card
			size="sm"
			data-testid={C.subscription(subscription.id)}
			data-due-soon={subscription.dueSoon || undefined}
			className={cn(
				subscription.dueSoon && 'ring-amber-500/50',
				!subscription.active && 'opacity-70',
			)}
		>
			<CardHeader>
				<CardTitle data-testid={C.subscriptionName} className="truncate">
					{subscription.name}
				</CardTitle>
				<CardDescription className="truncate">
					<span data-testid={C.subscriptionSchedule}>
						{scheduleLabel(subscription.unit, subscription.every)}
					</span>
					{account && ` · ${account.name}`}
				</CardDescription>
				<CardAction>
					<SubscriptionMenu
						subscription={subscription}
						subscriptions={subscriptions}
					/>
				</CardAction>
			</CardHeader>
			<CardContent className="space-y-2">
				<p
					data-testid={C.subscriptionAmount}
					className="text-2xl font-semibold tracking-tight tabular-nums"
				>
					{formatMoney(subscription.amountMinor, subscription.currency)}
				</p>
				<NextCharge subscription={subscription} />
			</CardContent>
		</Card>
	)
}
