import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatSignedMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	transaction: BankTransaction
	account: BankAccount | undefined
	category: BankCategory | undefined
	editing: boolean
	onEdit: () => void
}

/** One entry of the picked day; a click opens it in the form below. */
export function DayEntry({
	transaction,
	account,
	category,
	editing,
	onEdit,
}: Props) {
	const income = transaction.kind === 'income'
	const details = [transaction.note, account?.name].filter(Boolean).join(' · ')

	return (
		<li data-testid={C.entry(transaction.id)}>
			<button
				type="button"
				aria-pressed={editing}
				onClick={onEdit}
				className={cn(
					'grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-left transition-colors outline-none hover:bg-foreground/[0.035] focus-visible:bg-muted/50',
					editing && 'bg-blue-500/10 hover:bg-blue-500/10',
				)}
			>
				<CategoryIcon category={category} size={34} round />
				<span className="min-w-0">
					<span className="block truncate text-sm font-medium text-foreground">
						{category?.name ?? 'No category'}
					</span>
					{details && (
						<span className="block truncate text-xs text-muted-foreground">
							{details}
						</span>
					)}
				</span>
				<span
					data-testid={C.entryAmount}
					className={cn(
						'text-sm font-semibold tabular-nums',
						income && 'text-green-600 dark:text-green-400',
					)}
				>
					{account
						? formatSignedMoney(
								transaction.kind,
								transaction.amountMinor,
								account.currency,
							)
						: null}
				</span>
			</button>
		</li>
	)
}
