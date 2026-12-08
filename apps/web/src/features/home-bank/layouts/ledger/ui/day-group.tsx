import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { relativeDayLabel } from '../../../lib/day-label'
import type { DayGroup as Group } from '../../../lib/group-by-day'
import { formatDay } from '../../../lib/month'
import { formatNet } from '../lib/money'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { LedgerRow } from './ledger-row'

type Props = {
	group: Group
	today: string
	accounts: BankAccount[]
	categories: BankCategory[]
	editingId: string | null
	flashId: string | null
	onEdit: (transaction: BankTransaction) => void
	onDelete: (transaction: BankTransaction) => void
}

/** "Today  Thu, 26 Nov" with that day's net, then its rows. */
export function DayGroup({
	group,
	today,
	accounts,
	categories,
	editingId,
	flashId,
	onEdit,
	onDelete,
}: Props) {
	const label = relativeDayLabel(group.day, today)
	const date = formatDay(group.day)

	return (
		<section data-testid={T.day(group.day)} aria-label={label}>
			<div className="sticky top-0 z-[1] flex items-baseline justify-between gap-3 bg-card pt-3.5 pr-3.5 pb-1.5 pl-4 lg:pr-20 lg:pl-[18px]">
				<h3 data-testid={T.dayLabel} className="text-[12.5px] font-semibold">
					{label}
					{label !== date && (
						<span className="ml-1.5 font-normal text-muted-foreground">
							{date}
						</span>
					)}
				</h3>
				<span
					data-testid={T.dayNet}
					className="text-xs text-muted-foreground tabular-nums"
				>
					{group.totals
						.map((total) => formatNet(total.netMinor, total.currency))
						.join(' · ')}
				</span>
			</div>
			<ul>
				{group.transactions.map((transaction) => (
					<LedgerRow
						key={transaction.id}
						transaction={transaction}
						account={accounts.find((a) => a.id === transaction.accountId)}
						category={categories.find((c) => c.id === transaction.categoryId)}
						editing={transaction.id === editingId}
						flashing={transaction.id === flashId}
						onEdit={() => onEdit(transaction)}
						onDelete={() => onDelete(transaction)}
					/>
				))}
			</ul>
		</section>
	)
}
