import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import type { DeleteActions } from '../../model/use-delete-actions'
import type { HomeBank } from '../../model/use-home-bank'
import type { HomeBankDialogs as Dialogs } from '../../model/use-home-bank-dialogs'
import { AccountDialog } from '../../ui/account-dialog'
import { TransactionDialog } from '../../ui/transaction-dialog'

interface Props {
	bank: HomeBank
	deletes: DeleteActions
	dialogs: Dialogs
}

export function HomeBankDialogs({ bank, deletes, dialogs }: Props) {
	const { account, transaction, deleteAccount, deleteTransaction } = dialogs

	return (
		<>
			<TransactionDialog
				target={transaction.target}
				accounts={bank.accounts}
				categories={bank.categories}
				onClose={transaction.close}
			/>
			<AccountDialog target={account.target} onClose={account.close} />
			<ConfirmDialog
				open={deleteTransaction.target !== null}
				onOpenChange={(open) => !open && deleteTransaction.close()}
				title="Delete this transaction?"
				description="The account balance changes back. This can't be undone."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deleteTransaction.target)
						deletes.deleteTransaction(deleteTransaction.target.id)
				}}
			/>
			<ConfirmDialog
				open={deleteAccount.target !== null}
				onOpenChange={(open) => !open && deleteAccount.close()}
				title={`Delete ${deleteAccount.target?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deleteAccount.target)
						deletes.deleteAccount(deleteAccount.target.id)
				}}
			/>
		</>
	)
}
