import type { BankTransactionKind, Month } from '@my-time/contracts'
import { Minus, Plus } from 'lucide-react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { cn } from '@/shared/lib/cn'
import { currentMonth } from '../../../lib/month'
import { monthChipLabel, monthChips } from '../lib/months'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { Chip } from './chip'

const QUICK = [
	{
		kind: 'expense',
		label: 'Expense',
		hint: 'Money out',
		icon: Minus,
		tint: 'bg-orange-400/15 text-orange-300',
		testId: W.addExpense,
	},
	{
		kind: 'income',
		label: 'Income',
		hint: 'Money in',
		icon: Plus,
		tint: 'bg-green-500/15 text-green-400',
		testId: W.addIncome,
	},
] as const

type Props = {
	month: Month
	onMonthChange: (month: Month) => void
	onAdd: (kind: BankTransactionKind) => void
}

/** The two big add buttons and chips for the last few months. */
export function QuickBar({ month, onMonthChange, onAdd }: Props) {
	const timeZone = useAccountTimeZone()

	const current = currentMonth(timeZone)

	return (
		<div className="mt-2 mb-4 grid grid-cols-2 items-center gap-3 md:mb-[22px] md:flex md:flex-wrap">
			{QUICK.map(({ kind, label, hint, icon: Icon, tint, testId }) => (
				<button
					key={kind}
					type="button"
					data-testid={testId}
					onClick={() => onAdd(kind)}
					className="flex h-14 min-w-0 items-center gap-3 rounded-2xl border border-border bg-card pr-3.5 pl-2 text-left text-[15px] font-semibold transition-[background-color,scale] outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] md:min-w-[200px] md:pr-[22px] md:pl-2.5"
				>
					<span
						className={cn(
							'grid size-[38px] shrink-0 place-items-center rounded-xl',
							tint,
						)}
					>
						<Icon className="size-5" />
					</span>
					<span className="min-w-0">
						{label}
						<span className="hidden text-xs font-normal text-muted-foreground md:block">
							{hint}
						</span>
					</span>
				</button>
			))}
			<fieldset className="col-span-2 -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0 md:ml-auto">
				<legend className="sr-only">Month</legend>
				{monthChips(current, month).map((chip) => (
					<Chip
						key={chip}
						data-testid={W.monthChip(chip)}
						aria-pressed={chip === month}
						onClick={() => onMonthChange(chip)}
						className="h-[34px]"
					>
						{monthChipLabel(chip, current)}
					</Chip>
				))}
			</fieldset>
		</div>
	)
}
