import type { BankAccount } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { useDeleteActions } from '../../../model/use-delete-actions'
import { useHomeBankDialogs } from '../../../model/use-home-bank-dialogs'
import { HOME_BANK_TEST_IDS as T } from '../../../test-ids'
import { AccountDialog } from '../../../ui/account-dialog'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { AccountMiniCard } from './account-mini-card'

interface Props {
	accounts: BankAccount[]
}

/** The accounts under the calendar, with adding, renaming and deleting one. */
export function CalendarAccounts({ accounts }: Props) {
	const dialogs = useHomeBankDialogs()
	const deletes = useDeleteActions()

	const deleting = dialogs.deleteAccount.target

	return (
		<>
			<section
				aria-label="Accounts"
				data-testid={C.accounts}
				className="grid grid-cols-2 gap-2 @2xl/cal:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] @2xl/cal:gap-3"
			>
				{accounts.map((account) => (
					<AccountMiniCard
						key={account.id}
						account={account}
						onRename={() => dialogs.account.open(account)}
						onDelete={() => dialogs.deleteAccount.open(account)}
					/>
				))}
				<button
					type="button"
					data-testid={C.addAccount}
					onClick={() => dialogs.account.open('create')}
					className="flex min-h-16 items-center justify-center gap-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground transition-colors outline-none hover:bg-muted/50 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
				>
					<Plus className="size-4" />
					New account
				</button>
			</section>
			{deletes.error && (
				<p
					data-testid={T.actionError}
					role="alert"
					className="text-sm text-destructive"
				>
					{deletes.error}
				</p>
			)}
			<AccountDialog
				target={dialogs.account.target}
				onClose={dialogs.account.close}
			/>
			<ConfirmDialog
				open={deleting !== null}
				onOpenChange={(open) => !open && dialogs.deleteAccount.close()}
				title={`Delete ${deleting?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deleting) deletes.deleteAccount(deleting.id)
				}}
			/>
		</>
	)
}
