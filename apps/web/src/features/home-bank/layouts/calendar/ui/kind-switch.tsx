import type { BankTransactionKind } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

const OPTIONS: {
	kind: BankTransactionKind
	label: string
	testId: string
	on: string
}[] = [
	{
		kind: 'expense',
		label: 'Expense',
		testId: C.kindExpense,
		on: 'text-orange-600 dark:text-orange-300',
	},
	{
		kind: 'income',
		label: 'Income',
		testId: C.kindIncome,
		on: 'text-green-600 dark:text-green-400',
	},
]

interface Props {
	value: BankTransactionKind
	onChange: (kind: BankTransactionKind) => void
}

/** Expense / income, coloured like the amounts they add. */
export function KindSwitch({ value, onChange }: Props) {
	return (
		<fieldset className="grid grid-cols-2 gap-1 rounded-[10px] bg-muted p-1">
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
							'h-8 rounded-[7px] text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
							selected
								? cn('bg-background shadow-xs', option.on)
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
