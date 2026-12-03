import type { BankTransactionKind } from '@my-time/contracts'
import { ArrowDownLeft, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { LEDGER_TEST_IDS as T } from '../test-ids'

const KINDS: {
	kind: BankTransactionKind
	label: string
	icon: LucideIcon
	selected: string
}[] = [
	{
		kind: 'expense',
		label: 'Expense',
		icon: ArrowUpRight,
		selected: 'text-orange-600 dark:text-orange-300',
	},
	{
		kind: 'income',
		label: 'Income',
		icon: ArrowDownLeft,
		selected: 'text-green-600 dark:text-green-400',
	},
]

type Props = {
	value: BankTransactionKind
	onChange: (kind: BankTransactionKind) => void
}

export function ComposerKindToggle({ value, onChange }: Props) {
	return (
		<fieldset className="grid grid-cols-2 gap-1 rounded-[10px] bg-muted p-1">
			<legend className="sr-only">Kind</legend>
			{KINDS.map(({ kind, label, icon: Icon, selected }) => {
				const on = kind === value
				return (
					<button
						key={kind}
						type="button"
						aria-pressed={on}
						data-testid={T.kind(kind)}
						onClick={() => onChange(kind)}
						className={cn(
							'flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
							on
								? cn('bg-background shadow-sm', selected)
								: 'text-muted-foreground hover:text-foreground',
						)}
					>
						<Icon className="size-3.5" />
						{label}
					</button>
				)
			})}
		</fieldset>
	)
}
