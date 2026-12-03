import type { BankTransactionKind } from '@my-time/contracts'
import { X } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	editing: boolean
	kind: BankTransactionKind
	inline: boolean
	onCancel: () => void
}

function title(editing: boolean, kind: BankTransactionKind) {
	if (editing) return 'Edit transaction'
	return kind === 'income' ? 'New income' : 'New expense'
}

function HeaderAction({ editing, inline, onCancel }: Omit<Props, 'kind'>) {
	if (editing) {
		return (
			<Button
				type="button"
				variant="ghost"
				size="sm"
				data-testid={T.cancel}
				onClick={onCancel}
				className="text-muted-foreground"
			>
				<X />
				Cancel
			</Button>
		)
	}
	if (!inline) return null
	return <span className="text-xs text-muted-foreground">Esc clears</span>
}

export function ComposerHeader({ editing, kind, inline, onCancel }: Props) {
	return (
		<div className="mb-3 flex min-h-8 items-center justify-between">
			<h2 data-testid={T.composerTitle} className="text-sm font-semibold">
				{title(editing, kind)}
			</h2>
			<HeaderAction editing={editing} inline={inline} onCancel={onCancel} />
		</div>
	)
}
