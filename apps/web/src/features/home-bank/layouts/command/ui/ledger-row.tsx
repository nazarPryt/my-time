import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import { Send, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { formatSignedMoney } from '../../../lib/format-money'
import { formatDay } from '../../../lib/month'
import { CategoryIcon } from '../../../ui/category-icon'
import { COMMAND_TEST_IDS as T } from '../test-ids'

/** Shared by the header and the rows, so the columns line up. */
export const COLUMNS = {
	date: 'w-13.5 shrink-0 md:w-19',
	category: 'min-w-0 flex-[1.4_1_0%]',
	note: 'hidden min-w-0 flex-[1.2_1_0%] md:block',
	account: 'hidden w-30 shrink-0 @xl/ledger:block',
	amount: 'shrink-0 text-right md:w-32',
	actions: 'hidden w-10 shrink-0 md:block',
} as const

interface Props {
	transaction: BankTransaction
	category: BankCategory | undefined
	account: BankAccount | undefined
	/** The first row of its day shows the date. */
	firstOfDay: boolean
	editing: boolean
	justSaved: boolean
	onEdit: () => void
	onDelete: () => void
}

function Amount({
	transaction,
	account,
}: Pick<Props, 'transaction' | 'account'>) {
	if (!account) return null
	return formatSignedMoney(
		transaction.kind,
		transaction.amountMinor,
		account.currency,
	)
}

/** One entry; a click puts its line in the bar to edit it. */
export function LedgerRow({
	transaction,
	category,
	account,
	firstOfDay,
	editing,
	justSaved,
	onEdit,
	onDelete,
}: Props) {
	const day = parseISO(transaction.occurredOn)
	const name = category?.name ?? 'No category'
	const income = transaction.kind === 'income'

	return (
		<li
			data-testid={T.row(transaction.id)}
			data-editing={editing}
			className={cn(
				'group flex items-center border-b border-foreground/[0.045] transition-colors last:border-b-0',
				firstOfDay && 'border-t border-t-border first:border-t-0',
				editing ? 'bg-yellow-500/[0.07]' : 'hover:bg-foreground/[0.035]',
				justSaved && 'row-in',
			)}
		>
			<button
				type="button"
				data-testid={T.rowEdit}
				onClick={onEdit}
				aria-label={`Edit ${name}, ${formatDay(transaction.occurredOn)}`}
				className="flex h-13 min-w-0 flex-1 items-center gap-2.5 pr-3 pl-3 text-left md:pr-0 text-[13.5px] outline-none focus-visible:bg-muted/60 md:h-11 md:pl-4.5"
			>
				<span
					className={cn(COLUMNS.date, 'text-[12.5px] text-muted-foreground')}
				>
					{firstOfDay && (
						<>
							<b className="font-semibold text-foreground">
								{format(day, 'd')}
							</b>{' '}
							{format(day, 'EEE')}
						</>
					)}
				</span>
				<span className={cn(COLUMNS.category, 'flex items-center gap-2')}>
					<CategoryIcon category={category} size={26} round />
					<span className="min-w-0">
						<span className="flex items-center gap-1.5 font-medium">
							<span className="truncate">{name}</span>
							{transaction.source === 'telegram' && (
								<span
									data-testid={T.rowTelegram}
									title="Added from Telegram"
									className="shrink-0 text-sky-500"
								>
									<Send aria-hidden className="size-3" />
									<span className="sr-only">Added from Telegram</span>
								</span>
							)}
						</span>
						{transaction.note && (
							<span className="block truncate text-xs text-muted-foreground md:hidden">
								{transaction.note}
							</span>
						)}
					</span>
				</span>
				<span className={cn(COLUMNS.note, 'truncate text-muted-foreground')}>
					{transaction.note}
				</span>
				<span
					className={cn(
						COLUMNS.account,
						'truncate text-[12.5px] text-muted-foreground',
					)}
				>
					{account?.name}
				</span>
				<span
					data-testid={T.rowAmount}
					className={cn(
						COLUMNS.amount,
						'font-semibold whitespace-nowrap tabular-nums',
						income && 'text-green-600 dark:text-green-400',
					)}
				>
					<Amount transaction={transaction} account={account} />
				</span>
			</button>
			<span className={cn(COLUMNS.actions, 'pr-2 text-right')}>
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={T.rowDelete}
					aria-label={`Delete ${name}`}
					onClick={onDelete}
					className="text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive focus-visible:opacity-100"
				>
					<Trash2 className="size-3.5" />
				</Button>
			</span>
		</li>
	)
}
