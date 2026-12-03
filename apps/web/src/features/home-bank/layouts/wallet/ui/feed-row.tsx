import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatSignedMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { WALLET_TEST_IDS as W } from '../test-ids'

type Props = {
	transaction: BankTransaction
	account: BankAccount | undefined
	category: BankCategory | undefined
	/** Shown under the title when the feed holds every account. */
	showAccount: boolean
	onEdit: () => void
}

/** One entry: the note (or the category) on top, the rest below; tapping opens it. */
export function FeedRow({
	transaction,
	account,
	category,
	showAccount,
	onEdit,
}: Props) {
	const income = transaction.kind === 'income'
	const categoryName = category?.name ?? 'No category'
	const title = transaction.note || categoryName
	const details = [
		transaction.note ? categoryName : null,
		showAccount ? account?.name : null,
	]
		.filter(Boolean)
		.join(' · ')

	return (
		<li>
			<button
				type="button"
				data-testid={W.row(transaction.id)}
				onClick={onEdit}
				className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 px-4 py-2.5 text-left transition-colors outline-none hover:bg-white/[0.035] focus-visible:bg-muted/50 sm:px-[18px]"
			>
				<CategoryIcon category={category} size={40} round />
				<span className="min-w-0">
					<span
						data-testid={W.rowTitle}
						className="block truncate text-sm font-medium text-foreground"
					>
						{title}
					</span>
					{details && (
						<span
							data-testid={W.rowDetails}
							className="block truncate text-[12.5px] text-muted-foreground"
						>
							{details}
						</span>
					)}
				</span>
				<span
					data-testid={W.rowAmount}
					className={cn(
						'text-right text-sm font-semibold tabular-nums',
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
