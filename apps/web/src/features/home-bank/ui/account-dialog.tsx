import type { BankAccount } from '@my-time/contracts'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import { useHomeBankActions } from '../model/store'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { AccountForm } from './account-form'
import { RenameAccountForm } from './rename-account-form'

/** `create` adds an account; an account renames that one. */
export type AccountDialogTarget = 'create' | BankAccount

type Props = {
	target: AccountDialogTarget | null
	onClose: () => void
}

export function AccountDialog({ target, onClose }: Props) {
	const { createAccount } = useHomeBankActions()

	async function create(input: Parameters<typeof createAccount>[0]) {
		const result = await createAccount(input)
		if (result.ok) onClose()
		return result
	}

	return (
		<Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent data-testid={HOME_BANK_TEST_IDS.accountDialog}>
				{target === 'create' ? (
					<>
						<DialogHeader>
							<DialogTitle>New account</DialogTitle>
							<DialogDescription>
								Enter what the account holds today.
							</DialogDescription>
						</DialogHeader>
						<AccountForm submitLabel="Create account" onSave={create} />
					</>
				) : (
					target && <RenameAccountForm account={target} onDone={onClose} />
				)}
			</DialogContent>
		</Dialog>
	)
}
