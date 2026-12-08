import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatSignedMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	transaction: BankTransaction
	account: BankAccount | undefined
	category: BankCategory | undefined
	onOpen: () => void
}

/** One entry; the whole row opens it for editing. */
export function TransactionRow({
	transaction,
	account,
	category,
	onOpen,
}: Props) {
	const income = transaction.kind === 'income'
	const details = [transaction.note, account?.name].filter(Boolean).join(' · ')

	return (
		<li data-testid={I.transaction(transaction.id)}>
			<button
				type="button"
				onClick={onOpen}
				className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/60 sm:px-4.5"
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
					data-testid={I.transactionAmount}
					className={cn(
						'text-sm font-semibold tabular-nums text-foreground',
						income && 'text-green-600 dark:text-green-400',
					)}
				>
					{account &&
						formatSignedMoney(
							transaction.kind,
							transaction.amountMinor,
							account.currency,
						)}
				</span>
			</button>
		</li>
	)
}
