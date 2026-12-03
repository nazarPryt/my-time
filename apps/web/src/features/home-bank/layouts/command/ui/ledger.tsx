import type {
	BankAccount,
	BankCategory,
	BankTransaction,
	Month,
} from '@my-time/contracts'
import { format, parse } from 'date-fns'
import { cn } from '@/shared/lib/cn'
import { groupByDay } from '../../../lib/group-by-day'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { COLUMNS, LedgerRow } from './ledger-row'

interface Props {
	month: Month
	transactions: BankTransaction[]
	accounts: BankAccount[]
	categories: BankCategory[]
	loading: boolean
	editingId: string | null
	savedId: string | null
	onEdit: (transaction: BankTransaction) => void
	onDelete: (transaction: BankTransaction) => void
}

const HEADER =
	'text-[11px] font-semibold uppercase tracking-wider text-muted-foreground'

function LedgerHeader() {
	return (
		<div
			aria-hidden
			className="hidden items-center gap-2.5 border-b border-border pt-3 pb-2.5 pl-4.5 md:flex"
		>
			<span className={cn(COLUMNS.date, HEADER)}>Date</span>
			<span className={cn(COLUMNS.category, HEADER)}>Category</span>
			<span className={cn(COLUMNS.note, HEADER)}>Note</span>
			<span className={cn(COLUMNS.account, HEADER)}>Account</span>
			<span className={cn(COLUMNS.amount, HEADER)}>Amount</span>
			<span className={COLUMNS.actions} />
		</div>
	)
}

function LedgerRows({
	month,
	transactions,
	accounts,
	categories,
	editingId,
	savedId,
	onEdit,
	onDelete,
}: Omit<Props, 'loading'>) {
	if (transactions.length === 0) {
		const name = format(parse(month, 'yyyy-MM', new Date()), 'LLLL')
		return (
			<p
				data-testid={T.ledgerEmpty}
				className="px-6 py-10 text-center text-sm text-muted-foreground"
			>
				Nothing in {name} yet. Type a line to add the first one.
			</p>
		)
	}

	return (
		<ul aria-label="Transactions">
			{groupByDay(transactions, accounts).flatMap((group) =>
				group.transactions.map((transaction, index) => (
					<LedgerRow
						key={transaction.id}
						transaction={transaction}
						category={categories.find((c) => c.id === transaction.categoryId)}
						account={accounts.find((a) => a.id === transaction.accountId)}
						firstOfDay={index === 0}
						editing={transaction.id === editingId}
						justSaved={transaction.id === savedId}
						onEdit={() => onEdit(transaction)}
						onDelete={() => onDelete(transaction)}
					/>
				)),
			)}
		</ul>
	)
}

/** Every entry of the month, newest day first, one dense row each. */
export function Ledger({ loading, ...props }: Props) {
	return (
		<section
			aria-label="Ledger"
			aria-busy={loading}
			data-testid={T.ledger}
			className={cn(
				'@container/ledger overflow-hidden rounded-xl border border-border bg-card transition-opacity',
				loading && 'opacity-50',
			)}
		>
			<LedgerHeader />
			<LedgerRows {...props} />
		</section>
	)
}
