import { useDeleteActions } from '../../model/use-delete-actions'
import { useHomeBankDialogs } from '../../model/use-home-bank-dialogs'
import { useSubscriptions } from '../../model/use-subscriptions'
import { SubscriptionDialogs } from '../../ui/subscription-dialogs'
import type { HomeBankLayoutProps } from '../layout-contract'
import { useLedger } from './model/use-ledger'
import { LEDGER_TEST_IDS as T } from './test-ids'
import { AccountDialogs } from './ui/account-dialogs'
import { AccountPills } from './ui/account-pills'
import { AccountsCard } from './ui/accounts-card'
import { BillsCard } from './ui/bills-card'
import { ComposerForm } from './ui/composer-form'
import { ComposerSheet } from './ui/composer-sheet'
import { MobileBar } from './ui/mobile-bar'
import { MonthStats } from './ui/month-stats'
import { MonthSwitch } from './ui/month-switch'
import { TransactionsCard } from './ui/transactions-card'

/** Quick Ledger: the month's list on the left, an always-open composer on the right. */
export function Layout({ bank }: HomeBankLayoutProps) {
	const ledger = useLedger(bank)
	const dialogs = useHomeBankDialogs()
	const accountDeletes = useDeleteActions()
	const subscriptions = useSubscriptions()

	const { composer } = ledger

	function deleteEditing() {
		if (composer.draft.editing) ledger.remove(composer.draft.editing)
	}

	return (
		<div data-testid={T.root} className="mx-auto max-w-[1240px]">
			<div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 max-md:mb-3.5">
				<MonthSwitch month={bank.month} onChange={bank.showMonth} />
				<MonthStats summary={bank.summary} loading={bank.monthDimmed} />
			</div>

			{bank.error && (
				<p
					data-testid={T.error}
					role="alert"
					className="mb-4 text-sm text-destructive"
				>
					{bank.error}
				</p>
			)}

			{!ledger.wide && <AccountPills accounts={bank.accounts} />}

			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_372px]">
				<TransactionsCard bank={bank} ledger={ledger} />
				<aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-0">
					{ledger.wide && (
						<section
							aria-label="New entry"
							className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
						>
							<ComposerForm
								composer={composer}
								accounts={bank.accounts}
								inline
								onCancel={composer.clear}
								onDelete={deleteEditing}
							/>
						</section>
					)}
					<AccountsCard
						accounts={bank.accounts}
						error={accountDeletes.error}
						onAdd={() => dialogs.account.open('create')}
						onRename={dialogs.account.open}
						onDelete={dialogs.deleteAccount.open}
					/>
					<BillsCard subscriptions={subscriptions} />
				</aside>
			</div>

			{!ledger.wide && (
				<>
					<MobileBar onAdd={ledger.addNew} />
					<ComposerSheet
						open={ledger.sheetOpen}
						composer={composer}
						accounts={bank.accounts}
						onClose={ledger.closeSheet}
						onDelete={deleteEditing}
					/>
				</>
			)}

			<AccountDialogs
				dialogs={dialogs}
				onDeleteAccount={accountDeletes.deleteAccount}
			/>
			<SubscriptionDialogs subscriptions={subscriptions} />
		</div>
	)
}
