import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import type { AccountDialogTarget } from '../model/use-home-bank-dialogs'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { AccountForm } from './account-form'
import { RenameAccountForm } from './rename-account-form'

type Props = {
	target: AccountDialogTarget | null
	onClose: () => void
}

function AccountDialogBody({ target, onClose }: Props) {
	if (target === null) return null
	if (target !== 'create')
		return <RenameAccountForm account={target} onDone={onClose} />

	return (
		<>
			<DialogHeader>
				<DialogTitle>New account</DialogTitle>
				<DialogDescription>
					Enter what the account holds today.
				</DialogDescription>
			</DialogHeader>
			<AccountForm submitLabel="Create account" onCreated={onClose} />
		</>
	)
}

export function AccountDialog({ target, onClose }: Props) {
	return (
		<Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent data-testid={HOME_BANK_TEST_IDS.accountDialog}>
				<AccountDialogBody target={target} onClose={onClose} />
			</DialogContent>
		</Dialog>
	)
}
