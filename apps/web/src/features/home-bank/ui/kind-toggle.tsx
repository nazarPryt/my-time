import type { BankTransactionKind } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.transactionForm

const OPTIONS: { kind: BankTransactionKind; label: string; testId: string }[] =
	[
		{ kind: 'expense', label: 'Expense', testId: T.expense },
		{ kind: 'income', label: 'Income', testId: T.income },
	]

type Props = {
	value: BankTransactionKind
	onChange: (kind: BankTransactionKind) => void
}

/** Expense / income switch at the top of the transaction form. */
export function KindToggle({ value, onChange }: Props) {
	return (
		<fieldset className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
			<legend className="sr-only">Kind</legend>
			{OPTIONS.map((option) => {
				const selected = option.kind === value
				return (
					<button
						key={option.kind}
						type="button"
						aria-pressed={selected}
						data-testid={option.testId}
						onClick={() => onChange(option.kind)}
						className={cn(
							'h-8 rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
							selected
								? 'bg-background text-foreground shadow-xs'
								: 'text-muted-foreground hover:text-foreground',
						)}
					>
						{option.label}
					</button>
				)
			})}
		</fieldset>
	)
}
