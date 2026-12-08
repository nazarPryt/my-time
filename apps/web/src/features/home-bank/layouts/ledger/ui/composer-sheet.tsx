import type { BankAccount } from '@my-time/contracts'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from '@/shared/ui/dialog'
import type { Composer } from '../model/use-composer'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { ComposerForm } from './composer-form'

type Props = {
	open: boolean
	composer: Composer
	accounts: BankAccount[]
	onClose: () => void
	onDelete: () => void
}

/** On a narrow screen the composer slides up from the bottom. */
export function ComposerSheet({
	open,
	composer,
	accounts,
	onClose,
	onDelete,
}: Props) {
	return (
		<Dialog open={open} onOpenChange={(next) => !next && onClose()}>
			<DialogContent
				data-testid={T.sheet}
				onOpenAutoFocus={(event) => {
					event.preventDefault()
					composer.focusAmount(composer.draft.editing !== null)
				}}
				className="top-auto bottom-0 left-0 block max-h-[92dvh] w-full max-w-none translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-t-2xl rounded-b-none bg-card px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom md:left-1/2 md:max-w-xl md:-translate-x-1/2 [&>[data-slot=dialog-close]]:hidden"
			>
				<DialogTitle className="sr-only">Add or edit an entry</DialogTitle>
				<DialogDescription className="sr-only">
					Money in or out of one of your accounts.
				</DialogDescription>
				<div
					aria-hidden
					className="mx-auto mb-3 h-1 w-10 rounded-full bg-input"
				/>
				<ComposerForm
					composer={composer}
					accounts={accounts}
					inline={false}
					onCancel={onClose}
					onDelete={onDelete}
				/>
			</DialogContent>
		</Dialog>
	)
}
