import type { BankAccount, BankTransaction } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { useHomeBankActions, useHomeBankState } from '../model/store'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { AccountCards } from './account-cards'
import { AccountDialog, type AccountDialogTarget } from './account-dialog'
import { FirstAccountCard } from './first-account-card'
import { HomeBankSkeleton } from './home-bank-skeleton'
import { MonthSummary } from './month-summary'
import {
	TransactionDialog,
	type TransactionDialogTarget,
} from './transaction-dialog'
import { TransactionList } from './transaction-list'

export function HomeBankWidget() {
	const {
		month,
		accounts,
		categories,
		transactions,
		summary,
		loading,
		loadingMonth,
		error,
		actionError,
	} = useHomeBankState()
	const { load, showMonth, deleteAccount, deleteTransaction } =
		useHomeBankActions()
	const [transactionTarget, setTransactionTarget] =
		useState<TransactionDialogTarget | null>(null)
	const [accountTarget, setAccountTarget] =
		useState<AccountDialogTarget | null>(null)
	const [deletingAccount, setDeletingAccount] = useState<BankAccount | null>(
		null,
	)
	const [deletingTransaction, setDeletingTransaction] =
		useState<BankTransaction | null>(null)

	useEffect(() => {
		void load()
	}, [load])

	const hasAccounts = !loading && accounts.length > 0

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
					{loading ? (
						<HomeBankSkeleton />
					) : accounts.length === 0 && error ? (
						<div className="flex flex-col items-start gap-3">
							<p data-testid={T.error} className="text-sm text-destructive">
								{error}
							</p>
							<Button size="sm" variant="outline" onClick={() => void load()}>
								Try again
							</Button>
						</div>
					) : accounts.length === 0 ? (
						<FirstAccountCard />
					) : (
						<>
							<AccountCards
								accounts={accounts}
								onAdd={() => setAccountTarget('create')}
								onRename={setAccountTarget}
								onDelete={setDeletingAccount}
							/>
							<MonthSummary
								month={month}
								summary={summary}
								loading={loadingMonth}
								onMonthChange={(next) => void showMonth(next)}
							/>
							{(error || actionError) && (
								<p
									data-testid={error ? T.error : T.actionError}
									role="alert"
									className="text-sm text-destructive"
								>
									{error ?? actionError}
								</p>
							)}
							<TransactionList
								month={month}
								transactions={transactions}
								accounts={accounts}
								categories={categories}
								loading={loadingMonth}
								onAdd={() => setTransactionTarget('add')}
								onEdit={setTransactionTarget}
								onDelete={setDeletingTransaction}
							/>
						</>
					)}
				</div>
			</div>

			<TransactionDialog
				target={transactionTarget}
				accounts={accounts}
				categories={categories}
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
						void deleteTransaction(deletingTransaction.id)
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
					if (deletingAccount) void deleteAccount(deletingAccount.id)
				}}
			/>
		</div>
	)
}
