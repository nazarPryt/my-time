import type { BankTransactionKind } from '@my-time/contracts'
import { Trash2 } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	editing: boolean
	kind: BankTransactionKind
	saving: boolean
	inline: boolean
	onDelete: () => void
}

export function ComposerFooter({
	editing,
	kind,
	saving,
	inline,
	onDelete,
}: Props) {
	if (editing) {
		return (
			<div className="mt-4 grid grid-cols-2 gap-2">
				<Button
					type="button"
					variant="outline"
					data-testid={T.delete}
					onClick={onDelete}
					className="h-10"
				>
					<Trash2 />
					Delete
				</Button>
				<Button
					type="submit"
					data-testid={T.submit}
					isLoading={saving}
					className="h-10"
				>
					Save changes
				</Button>
			</div>
		)
	}

	return (
		<>
			<Button
				type="submit"
				data-testid={T.submit}
				isLoading={saving}
				className="mt-4 h-10 w-full text-[14.5px]"
			>
				{kind === 'income' ? 'Add income' : 'Add expense'}
				{inline && (
					<kbd className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-b-2 border-white/25 px-1 font-mono text-[11px] text-white/70">
						⏎
					</kbd>
				)}
			</Button>
			<p className="mt-2.5 text-center text-xs text-muted-foreground">
				Kind, account and date stay as they are for the next entry.
			</p>
		</>
	)
}
