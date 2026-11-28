import type {
	BankAccount,
	BankCategory,
	BankTransaction,
	Month,
} from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { formatMonth } from '../lib/month'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { TransactionRow } from './transaction-row'

type Props = {
	month: Month
	transactions: BankTransaction[]
	accounts: BankAccount[]
	categories: BankCategory[]
	loading: boolean
	onAdd: () => void
	onEdit: (transaction: BankTransaction) => void
	onDelete: (transaction: BankTransaction) => void
}

export function TransactionList({
	month,
	transactions,
	accounts,
	categories,
	loading,
	onAdd,
	onEdit,
	onDelete,
}: Props) {
	return (
		<section
			aria-label="Transactions"
			data-testid={T.transactionsSection}
			aria-busy={loading}
			className={cn(
				'rounded-xl border border-border bg-card overflow-hidden transition-opacity',
				loading && 'opacity-50',
			)}
		>
			<h2 className="px-4 py-3.5 border-b border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground">
				Transactions
			</h2>
			{transactions.length === 0 ? (
				<div
					data-testid={T.transactionsEmpty}
					className="px-4 py-10 flex flex-col items-center gap-3 text-center"
				>
					<p className="text-sm text-muted-foreground">
						Nothing recorded in {formatMonth(month)}.
					</p>
					<Button size="sm" variant="outline" onClick={onAdd}>
						<Plus />
						Add a transaction
					</Button>
				</div>
			) : (
				<ul data-testid={T.transactions} className="divide-y divide-border">
					{transactions.map((transaction) => (
						<TransactionRow
							key={transaction.id}
							transaction={transaction}
							account={accounts.find((a) => a.id === transaction.accountId)}
							category={categories.find((c) => c.id === transaction.categoryId)}
							onEdit={() => onEdit(transaction)}
							onDelete={() => onDelete(transaction)}
						/>
					))}
				</ul>
			)}
		</section>
	)
}
