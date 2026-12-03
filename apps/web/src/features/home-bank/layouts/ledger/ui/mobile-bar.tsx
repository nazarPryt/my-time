import type { BankTransactionKind } from '@my-time/contracts'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { LEDGER_TEST_IDS as T } from '../test-ids'

/** Stays at the bottom of a narrow screen; each button opens the composer. */
export function MobileBar({
	onAdd,
}: {
	onAdd: (kind: BankTransactionKind) => void
}) {
	return (
		<div className="sticky bottom-0 z-30 -mx-4 -mb-4 mt-2 grid grid-cols-2 gap-2.5 bg-linear-to-b from-transparent via-background via-30% to-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:-mx-8 md:-mb-8 md:px-8">
			<Button
				variant="outline"
				data-testid={T.addIncome}
				onClick={() => onAdd('income')}
				className="h-12 rounded-xl text-[15px]"
			>
				<Plus />
				Income
			</Button>
			<Button
				data-testid={T.addExpense}
				onClick={() => onAdd('expense')}
				className="h-12 rounded-xl text-[15px]"
			>
				<Minus />
				Expense
			</Button>
		</div>
	)
}
