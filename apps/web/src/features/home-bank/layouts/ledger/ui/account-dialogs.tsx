import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import type { HomeBankDialogs } from '../../../model/use-home-bank-dialogs'
import { AccountDialog } from '../../../ui/account-dialog'

type Props = {
	dialogs: HomeBankDialogs
	onDeleteAccount: (id: string) => void
}

/** New / rename account, and the question before deleting one. */
export function AccountDialogs({ dialogs, onDeleteAccount }: Props) {
	const { account, deleteAccount } = dialogs

	return (
		<>
			<AccountDialog target={account.target} onClose={account.close} />
			<ConfirmDialog
				open={deleteAccount.target !== null}
				onOpenChange={(open) => !open && deleteAccount.close()}
				title={`Delete ${deleteAccount.target?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deleteAccount.target) onDeleteAccount(deleteAccount.target.id)
				}}
			/>
		</>
	)
}
