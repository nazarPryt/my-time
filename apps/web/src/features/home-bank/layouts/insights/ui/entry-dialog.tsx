import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import type { TransactionDialogTarget } from '../../../model/use-home-bank-dialogs'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { EntryForm } from './entry-form'

interface Props {
	target: TransactionDialogTarget | null
	accounts: BankAccount[]
	categories: BankCategory[]
	onClose: () => void
	onDelete: (transaction: BankTransaction) => void
}

/** Adding and editing share one dialog; a row opens it with its entry. */
export function EntryDialog({
	target,
	accounts,
	categories,
	onClose,
	onDelete,
}: Props) {
	const transaction = target === 'add' ? null : target

	return (
		<Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent
				data-testid={I.dialog}
				className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
			>
				<DialogHeader>
					<DialogTitle className="text-base font-semibold">
						{transaction ? 'Edit transaction' : 'Add transaction'}
					</DialogTitle>
					<DialogDescription className="sr-only">
						Money in or out of one of your accounts.
					</DialogDescription>
				</DialogHeader>
				{/* The content unmounts on close, so every open starts a fresh form. */}
				<EntryForm
					transaction={transaction}
					accounts={accounts}
					categories={categories}
					onSaved={onClose}
					onDelete={onDelete}
				/>
			</DialogContent>
		</Dialog>
	)
}
