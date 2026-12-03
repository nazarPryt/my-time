import type { BankTransactionKind } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { WALLET_TEST_IDS as W } from '../test-ids'

const OPTIONS: { kind: BankTransactionKind; label: string; on: string }[] = [
	{ kind: 'expense', label: 'Expense', on: 'text-orange-300' },
	{ kind: 'income', label: 'Income', on: 'text-green-400' },
]

type Props = {
	value: BankTransactionKind
	onChange: (kind: BankTransactionKind) => void
}

/** Expense / Income at the top of the drawer; the chosen one takes its colour. */
export function KindSwitch({ value, onChange }: Props) {
	return (
		<fieldset className="grid w-60 grid-cols-2 gap-1 rounded-[10px] bg-muted p-1">
			<legend className="sr-only">Kind</legend>
			{OPTIONS.map((option) => {
				const selected = option.kind === value
				return (
					<button
						key={option.kind}
						type="button"
						aria-pressed={selected}
						data-testid={W.kind(option.kind)}
						onClick={() => onChange(option.kind)}
						className={cn(
							'h-[34px] rounded-[7px] text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50',
							selected && ['bg-background shadow-xs', option.on],
						)}
					>
						{option.label}
					</button>
				)
			})}
		</fieldset>
	)
}
