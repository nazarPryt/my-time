import type { BankAccount, BankCategory } from '@my-time/contracts'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/shared/ui/dialog'
import type { TransactionDialogTarget } from '../model/use-home-bank-dialogs'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { TransactionForm } from './transaction-form'

type Props = {
	target: TransactionDialogTarget | null
	accounts: BankAccount[]
	categories: BankCategory[]
	onClose: () => void
}

export function TransactionDialog({
	target,
	accounts,
	categories,
	onClose,
}: Props) {
	const transaction = target === 'add' ? null : target

	return (
		<Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
			<DialogContent
				data-testid={HOME_BANK_TEST_IDS.transactionDialog}
				className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
			>
				<DialogHeader>
					<DialogTitle>
						{transaction ? 'Edit transaction' : 'Add transaction'}
					</DialogTitle>
					<DialogDescription className="sr-only">
						Money in or out of one of your accounts.
					</DialogDescription>
				</DialogHeader>
				{/* The content unmounts on close, so every open starts a fresh form. */}
				<TransactionForm
					transaction={transaction}
					accounts={accounts}
					categories={categories}
					onSaved={onClose}
				/>
			</DialogContent>
		</Dialog>
	)
}
