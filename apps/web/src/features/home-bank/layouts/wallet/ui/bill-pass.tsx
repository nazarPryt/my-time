import type { BankAccount, BankSubscription } from '@my-time/contracts'
import { MoreVertical } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import {
	dueInLabel,
	formatShortDay,
	scheduleLabel,
} from '../../../lib/subscription-labels'
import type { Subscriptions } from '../../../model/use-subscriptions'
import { SubscriptionMenu } from '../../../ui/subscription-menu'
import { CANCELLED_PASS, passBackground } from '../lib/pass-style'
import { WALLET_TEST_IDS as W } from '../test-ids'

type Props = {
	subscription: BankSubscription
	account: BankAccount | undefined
	index: number
	subscriptions: Subscriptions
}

/** The punched holes and dashed tear line between the pass and its stub. */
function Perforation() {
	return (
		<span aria-hidden className="relative my-2.5 block">
			<span className="absolute top-1/2 -left-[22px] size-4 -translate-y-1/2 rounded-full bg-background" />
			<span className="block border-t border-dashed border-white/35" />
			<span className="absolute top-1/2 -right-[22px] size-4 -translate-y-1/2 rounded-full bg-background" />
		</span>
	)
}

function countdown(subscription: BankSubscription): string {
	if (!subscription.active || subscription.daysUntilDue === null)
		return 'Cancelled'
	return dueInLabel(subscription.daysUntilDue)
}

/** A bill as a wallet pass: countdown and amount on top, date, schedule and account on the stub. */
export function BillPass({
	subscription,
	account,
	index,
	subscriptions,
}: Props) {
	const background = subscription.active
		? passBackground(index)
		: CANCELLED_PASS

	return (
		<article
			data-testid={W.pass(subscription.id)}
			data-due-soon={subscription.dueSoon || undefined}
			aria-label={`${subscription.name}, ${formatMoney(subscription.amountMinor, subscription.currency)}, ${countdown(subscription)}`}
			className={cn(
				'relative flex w-[196px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl px-3.5 pt-3 pb-3 text-white shadow-sm md:w-[220px]',
				subscription.dueSoon &&
					'ring-2 ring-amber-300 ring-offset-2 ring-offset-background',
			)}
			style={{ background }}
		>
			<div className="flex items-start justify-between gap-2">
				<span
					data-testid={W.passName}
					className="min-w-0 truncate pt-1 text-[13px] font-semibold md:text-sm"
				>
					{subscription.name}
				</span>
				<SubscriptionMenu
					subscription={subscription}
					subscriptions={subscriptions}
					trigger={
						<button
							type="button"
							data-testid={W.passMenu}
							aria-label={`Options for ${subscription.name}`}
							className="-mr-1.5 grid size-7 shrink-0 place-items-center rounded-full text-white/85 outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/70"
						>
							<MoreVertical className="size-4" />
						</button>
					}
				/>
			</div>
			<span
				data-testid={W.passCountdown}
				className="mt-3 text-[11px] font-semibold tracking-wider text-white/75 uppercase"
			>
				{countdown(subscription)}
			</span>
			<span
				data-testid={W.passAmount}
				className="text-2xl leading-tight font-semibold tracking-tight tabular-nums"
			>
				{formatMoney(subscription.amountMinor, subscription.currency)}
			</span>
			<Perforation />
			<span
				data-testid={W.passStub}
				className="flex items-center justify-between gap-2 text-[11.5px] text-white/80"
			>
				<span className="truncate">
					{scheduleLabel(subscription.unit, subscription.every)}
				</span>
				<span className="shrink-0 font-semibold tabular-nums">
					{formatShortDay(subscription.nextDueOn)}
				</span>
			</span>
			{account && (
				<span className="truncate text-[11px] text-white/60">
					{account.name}
				</span>
			)}
		</article>
	)
}
