import type { BankAccount, BankTransaction } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { SkeletonStatus } from '@/shared/ui/skeleton'
import { useDeleteActions } from '../model/use-delete-actions'
import { useHomeBank } from '../model/use-home-bank'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { AccountCards } from './account-cards'
import { AccountDialog, type AccountDialogTarget } from './account-dialog'
import { ErrorWithRetry } from './error-with-retry'
import { FirstAccountCard } from './first-account-card'
import { HomeBankSkeleton } from './home-bank-skeleton'
import { MonthSkeleton } from './month-skeleton'
import { MonthSummary } from './month-summary'
import {
	TransactionDialog,
	type TransactionDialogTarget,
} from './transaction-dialog'
import { TransactionList } from './transaction-list'

export function HomeBankWidget() {
	const bank = useHomeBank()
	const deletes = useDeleteActions()
	const [transactionTarget, setTransactionTarget] =
		useState<TransactionDialogTarget | null>(null)
	const [accountTarget, setAccountTarget] =
		useState<AccountDialogTarget | null>(null)
	const [deletingAccount, setDeletingAccount] = useState<BankAccount | null>(
		null,
	)
	const [deletingTransaction, setDeletingTransaction] =
		useState<BankTransaction | null>(null)

	const hasAccounts = bank.status === 'ready' && bank.accounts.length > 0
	const inlineError = bank.error ?? deletes.error

	return (
		<div data-testid={T.page} className="h-full flex flex-col">
			<header className="h-14 flex items-center justify-between gap-4 px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Home Bank
				</h1>
				{hasAccounts && (
					<Button
						size="sm"
						data-testid={T.addTransaction}
						onClick={() => setTransactionTarget('add')}
					>
						<Plus />
						Add
					</Button>
				)}
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
					{bank.status === 'loading' ? (
						<HomeBankSkeleton />
					) : bank.status === 'error' ? (
						<ErrorWithRetry
							testId={T.error}
							retryTestId={T.retry}
							onRetry={bank.retry}
						>
							{bank.error}
						</ErrorWithRetry>
					) : bank.accounts.length === 0 ? (
						<FirstAccountCard />
					) : (
						<>
							<AccountCards
								accounts={bank.accounts}
								onAdd={() => setAccountTarget('create')}
								onRename={setAccountTarget}
								onDelete={setDeletingAccount}
							/>
							{bank.monthLoading ? (
								<SkeletonStatus
									label="Loading the month…"
									data-testid={T.monthLoading}
									className="space-y-4 sm:space-y-6"
								>
									<MonthSkeleton />
								</SkeletonStatus>
							) : (
								<MonthSummary
									month={bank.month}
									summary={bank.summary}
									loading={bank.monthDimmed}
									onMonthChange={bank.showMonth}
								/>
							)}
							{inlineError && (
								<p
									data-testid={bank.error ? T.error : T.actionError}
									role="alert"
									className="text-sm text-destructive"
								>
									{inlineError}
								</p>
							)}
							{bank.monthError && (
								<ErrorWithRetry
									testId={T.monthError}
									retryTestId={T.retryMonth}
									retrying={bank.retryingMonth}
									onRetry={bank.retryMonth}
								>
									{bank.monthError}
								</ErrorWithRetry>
							)}
							{bank.transactions && (
								<TransactionList
									month={bank.month}
									transactions={bank.transactions}
									accounts={bank.accounts}
									categories={bank.categories}
									loading={bank.monthDimmed}
									onAdd={() => setTransactionTarget('add')}
									onEdit={setTransactionTarget}
									onDelete={setDeletingTransaction}
								/>
							)}
						</>
					)}
				</div>
			</div>

			<TransactionDialog
				target={transactionTarget}
				accounts={bank.accounts}
				categories={bank.categories}
				onClose={() => setTransactionTarget(null)}
			/>
			<AccountDialog
				target={accountTarget}
				onClose={() => setAccountTarget(null)}
			/>
			<ConfirmDialog
				open={deletingTransaction !== null}
				onOpenChange={(open) => !open && setDeletingTransaction(null)}
				title="Delete this transaction?"
				description="The account balance changes back. This can't be undone."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deletingTransaction)
						deletes.deleteTransaction(deletingTransaction.id)
				}}
			/>
			<ConfirmDialog
				open={deletingAccount !== null}
				onOpenChange={(open) => !open && setDeletingAccount(null)}
				title={`Delete ${deletingAccount?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deletingAccount) deletes.deleteAccount(deletingAccount.id)
				}}
			/>
		</div>
	)
}
