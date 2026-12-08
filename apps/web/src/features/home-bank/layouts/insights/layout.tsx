import type { BankTransaction } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { formatSignedMoney } from '../../lib/format-money'
import { useDeleteWithUndo } from '../../model/use-delete-with-undo'
import { useHomeBankDialogs } from '../../model/use-home-bank-dialogs'
import { useSubscriptions } from '../../model/use-subscriptions'
import { AccountDialog } from '../../ui/account-dialog'
import { SubscriptionDialogs } from '../../ui/subscription-dialogs'
import type { HomeBankLayoutProps } from '../layout-contract'
import { useAccountDelete } from './model/use-account-delete'
import { useMonthInsights } from './model/use-month-insights'
import { INSIGHTS_TEST_IDS as I } from './test-ids'
import { BalanceCard } from './ui/balance-card'
import { EntryDialog } from './ui/entry-dialog'
import { MonthArea } from './ui/month-area'
import { SubscriptionsCard } from './ui/subscriptions-card'

/** Month Insights: the month's numbers, where the money went and a chart by day over the list. */
export function Layout({ bank }: HomeBankLayoutProps) {
	const dialogs = useHomeBankDialogs()
	const insights = useMonthInsights(bank)
	const deleteWithUndo = useDeleteWithUndo()
	const deleteAccount = useAccountDelete()
	const subscriptions = useSubscriptions()

	const accountToDelete = dialogs.deleteAccount.target

	function addTransaction() {
		dialogs.transaction.open('add')
	}

	function deleteTransaction(transaction: BankTransaction) {
		const category = bank.categories.find(
			(c) => c.id === transaction.categoryId,
		)
		const currency = bank.accounts.find(
			(a) => a.id === transaction.accountId,
		)?.currency
		const amount = currency
			? ` ${formatSignedMoney(transaction.kind, transaction.amountMinor, currency)}`
			: ''
		dialogs.transaction.close()
		deleteWithUndo.remove(
			transaction,
			`${category?.name ?? 'transaction'}${amount}`,
		)
	}

	return (
		<div
			data-testid={I.root}
			className="@container mx-auto max-w-[1240px] pb-24 md:pb-0"
		>
			<div className="mb-5 hidden justify-end md:flex">
				<Button data-testid={I.add} onClick={addTransaction}>
					<Plus />
					Add transaction
				</Button>
			</div>

			{bank.error && (
				<p
					data-testid={I.balancesError}
					role="alert"
					className="mb-4 text-sm text-destructive"
				>
					{bank.error}
				</p>
			)}

			<div className="grid items-start gap-3.5 sm:gap-5 @4xl:grid-cols-[minmax(0,1fr)_330px]">
				<MonthArea
					bank={bank}
					insights={insights}
					onAdd={addTransaction}
					onOpen={dialogs.transaction.open}
				/>
				<aside className="grid min-w-0 gap-3.5 sm:gap-5 @4xl:col-start-2">
					<BalanceCard
						accounts={bank.accounts}
						onAdd={() => dialogs.account.open('create')}
						onRename={dialogs.account.open}
						onDelete={dialogs.deleteAccount.open}
					/>
					<SubscriptionsCard subscriptions={subscriptions} />
				</aside>
			</div>

			<Button
				data-testid={I.fab}
				aria-label="Add transaction"
				onClick={addTransaction}
				className="fixed right-4 bottom-5 z-30 size-14 rounded-full shadow-[0_10px_30px_color-mix(in_oklch,var(--primary)_55%,transparent)] md:hidden [&_svg:not([class*='size-'])]:size-6"
			>
				<Plus />
			</Button>

			<EntryDialog
				target={dialogs.transaction.target}
				accounts={bank.accounts}
				categories={bank.categories}
				onClose={dialogs.transaction.close}
				onDelete={deleteTransaction}
			/>
			<AccountDialog
				target={dialogs.account.target}
				onClose={dialogs.account.close}
			/>
			<SubscriptionDialogs subscriptions={subscriptions} />
			<ConfirmDialog
				open={accountToDelete !== null}
				onOpenChange={(open) => !open && dialogs.deleteAccount.close()}
				title={`Delete ${accountToDelete?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (accountToDelete) deleteAccount(accountToDelete)
				}}
			/>
		</div>
	)
}
