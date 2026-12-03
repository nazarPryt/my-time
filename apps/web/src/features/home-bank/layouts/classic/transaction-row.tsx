import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { ArrowDownLeft, ArrowUpRight, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { formatSignedMoney } from '../../lib/format-money'
import { formatDay } from '../../lib/month'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'

type Props = {
	transaction: BankTransaction
	account: BankAccount | undefined
	category: BankCategory | undefined
	onEdit: () => void
	onDelete: () => void
}

export function TransactionRow({
	transaction,
	account,
	category,
	onEdit,
	onDelete,
}: Props) {
	const income = transaction.kind === 'income'
	const Icon = income ? ArrowDownLeft : ArrowUpRight
	const details = [
		transaction.note,
		account?.name,
		formatDay(transaction.occurredOn),
	]
		.filter(Boolean)
		.join(' · ')

	return (
		<li
			data-testid={T.transaction(transaction.id)}
			className="flex items-center gap-1 pr-2"
		>
			<button
				type="button"
				data-testid={T.transactionEdit}
				onClick={onEdit}
				className="flex flex-1 min-w-0 items-center gap-3 px-4 py-3 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50 transition-colors"
			>
				<span
					className={cn(
						'flex size-8 shrink-0 items-center justify-center rounded-full',
						income
							? 'bg-green-500/10 text-green-600 dark:text-green-400'
							: 'bg-muted text-muted-foreground',
					)}
				>
					<Icon className="size-4" />
				</span>
				<span className="flex-1 min-w-0">
					<span className="block truncate text-sm font-medium text-foreground">
						{category?.name ?? 'No category'}
					</span>
					<span className="block truncate text-xs text-muted-foreground">
						{details}
					</span>
				</span>
				<span
					data-testid={T.transactionAmount}
					className={cn(
						'shrink-0 text-sm font-semibold tabular-nums',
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
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={T.transactionDelete}
				aria-label="Delete transaction"
				onClick={onDelete}
				className="text-muted-foreground hover:text-destructive shrink-0"
			>
				<Trash2 />
			</Button>
		</li>
	)
}
