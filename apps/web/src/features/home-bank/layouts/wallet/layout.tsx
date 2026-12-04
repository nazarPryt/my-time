import { useState } from 'react'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { monthOf } from '../../lib/month'
import { useDeleteWithUndo } from '../../model/use-delete-with-undo'
import { useHomeBankDialogs } from '../../model/use-home-bank-dialogs'
import { useSubscriptions } from '../../model/use-subscriptions'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'
import { AccountDialog } from '../../ui/account-dialog'
import { SubscriptionDialogs } from '../../ui/subscription-dialogs'
import type { HomeBankLayoutProps } from '../layout-contract'
import { ofAccount } from './lib/account-numbers'
import { useAccountDelete } from './model/use-account-delete'
import { useWalletDrawer } from './model/use-wallet-drawer'
import { WALLET_TEST_IDS as W } from './test-ids'
import { AccountRail } from './ui/account-rail'
import { AddDrawer } from './ui/add-drawer'
import { BillPasses } from './ui/bill-passes'
import { Feed } from './ui/feed'
import { QuickBar } from './ui/quick-bar'
import { SidePanel } from './ui/side-panel'

/** Account cards to swipe, two big add buttons, bills as passes, the month's feed, and a drawer with a keypad. */
export function Layout({ bank }: HomeBankLayoutProps) {
	const dialogs = useHomeBankDialogs()
	const drawer = useWalletDrawer()
	const deletes = useDeleteWithUndo()
	const deleting = useAccountDelete()
	const subscriptions = useSubscriptions()

	const [accountId, setAccountId] = useState<string | null>(null)

	// A deleted account falls back to "All accounts".
	const selected = bank.accounts.find((a) => a.id === accountId) ?? null
	const transactions = ofAccount(bank.transactions ?? [], selected?.id ?? null)

	function select(next: string | null) {
		setAccountId(next)
		deleting.reset()
	}

	/** The drawer closes and the page shows the month the entry is in. */
	function saved(day: string) {
		drawer.close()
		if (monthOf(day) !== bank.month) bank.showMonth(monthOf(day))
	}

	return (
		<div data-testid={W.root} className="mx-auto max-w-[1240px]">
			<AccountRail
				accounts={bank.accounts}
				selectedId={selected?.id ?? null}
				onSelect={select}
				onNewAccount={() => dialogs.account.open('create')}
			/>
			<QuickBar
				month={bank.month}
				onMonthChange={bank.showMonth}
				onAdd={drawer.add}
			/>
			<BillPasses subscriptions={subscriptions} />
			{bank.error && (
				<p
					data-testid={T.error}
					role="alert"
					className="mb-4 text-sm text-destructive"
				>
					{bank.error}
				</p>
			)}

			<div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<Feed
					bank={bank}
					account={selected}
					transactions={transactions}
					onAdd={drawer.add}
					onEdit={drawer.edit}
				/>
				<SidePanel
					bank={bank}
					account={selected}
					transactions={transactions}
					deleting={deleting}
					onRename={dialogs.account.open}
					onNewAccount={() => dialogs.account.open('create')}
				/>
			</div>

			<AddDrawer
				drawer={drawer}
				accounts={bank.accounts}
				categories={bank.categories}
				accountId={selected?.id ?? null}
				onSaved={saved}
				onDelete={(transaction, what) => {
					drawer.close()
					deletes.remove(transaction, what)
				}}
			/>
			<AccountDialog
				target={dialogs.account.target}
				onClose={dialogs.account.close}
			/>
			<SubscriptionDialogs subscriptions={subscriptions} />
			<ConfirmDialog
				open={deleting.confirming !== null}
				onOpenChange={(open) => !open && deleting.cancel()}
				title={`Delete ${deleting.confirming?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={deleting.confirm}
			/>
		</div>
	)
}
