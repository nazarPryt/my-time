import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { Pencil, Send, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { formatSignedMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	transaction: BankTransaction
	account: BankAccount | undefined
	category: BankCategory | undefined
	editing: boolean
	flashing: boolean
	onEdit: () => void
	onDelete: () => void
}

export function LedgerRow({
	transaction,
	account,
	category,
	editing,
	flashing,
	onEdit,
	onDelete,
}: Props) {
	const income = transaction.kind === 'income'
	const name = category?.name ?? 'No category'

	return (
		<li
			data-testid={T.row(transaction.id)}
			data-editing={editing || undefined}
			data-flash={flashing || undefined}
			className={cn(
				'group relative flex items-center transition-colors duration-700 hover:bg-foreground/[0.035]',
				editing &&
					'bg-sidebar-primary/10 before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-r-[3px] before:bg-sidebar-primary hover:bg-sidebar-primary/10',
				flashing &&
					'animate-in bg-sidebar-primary/20 fade-in-0 slide-in-from-top-1.5 duration-500',
			)}
		>
			<button
				type="button"
				data-testid={T.rowOpen}
				aria-label={`Edit ${name}`}
				onClick={onEdit}
				className="grid min-w-0 flex-1 grid-cols-[auto_1fr_auto] items-center gap-3 py-2 pr-3.5 pl-4 text-left outline-none focus-visible:bg-muted/50 lg:pr-0 lg:pl-[18px]"
			>
				<CategoryIcon category={category} size={36} />
				<span className="min-w-0">
					<span className="flex min-w-0 items-center gap-1.5 font-medium">
						<span className="shrink-0">{name}</span>
						{transaction.note && (
							<span className="truncate font-normal text-muted-foreground">
								· {transaction.note}
							</span>
						)}
					</span>
					<span className="mt-px flex items-center gap-1.5 text-xs text-muted-foreground">
						{account?.name}
						{transaction.source === 'telegram' && (
							<>
								<span aria-hidden>·</span>
								<Send
									size={11}
									aria-label="Added from Telegram"
									className="text-sky-400"
								/>
							</>
						)}
					</span>
				</span>
				<span
					data-testid={T.rowAmount}
					className={cn(
						'text-right font-semibold tabular-nums',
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
			<span
				className={cn(
					'hidden shrink-0 gap-0.5 pr-2.5 pl-3 transition-opacity lg:flex',
					!editing &&
						'lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100',
				)}
			>
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={T.rowEdit}
					aria-label={`Edit ${name}`}
					onClick={onEdit}
					className="size-7 text-muted-foreground"
				>
					<Pencil className="size-3.5" />
				</Button>
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={T.rowDelete}
					aria-label={`Delete ${name}`}
					onClick={onDelete}
					className="size-7 text-muted-foreground hover:text-destructive"
				>
					<Trash2 className="size-3.5" />
				</Button>
			</span>
		</li>
	)
}
