import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { relativeDayLabel } from '../../../lib/day-label'
import { formatSignedMoney } from '../../../lib/format-money'
import { groupByDay } from '../../../lib/group-by-day'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { TransactionRow } from './transaction-row'

interface Props {
	transactions: BankTransaction[]
	accounts: BankAccount[]
	categories: BankCategory[]
	today: string
	onOpen: (transaction: BankTransaction) => void
}

/** The list, one block per day with that day's net, newest first. */
export function DayGroups({
	transactions,
	accounts,
	categories,
	today,
	onOpen,
}: Props) {
	const groups = groupByDay(transactions, accounts)
	const accountById = new Map(accounts.map((a) => [a.id, a]))
	const categoryById = new Map(categories.map((c) => [c.id, c]))

	return (
		<div className="pb-2">
			{groups.map((group) => (
				<section
					key={group.day}
					data-testid={I.dayGroup(group.day)}
					aria-label={relativeDayLabel(group.day, today)}
				>
					<h3 className="flex justify-between gap-4 px-4 pt-3 pb-1 text-xs font-semibold text-muted-foreground sm:px-4.5">
						<span>{relativeDayLabel(group.day, today)}</span>
						<span data-testid={I.dayTotal} className="tabular-nums">
							{group.totals
								.map((total) =>
									formatSignedMoney(
										total.netMinor < 0 ? 'expense' : 'income',
										Math.abs(total.netMinor),
										total.currency,
									),
								)
								.join(' · ')}
						</span>
					</h3>
					<ul>
						{group.transactions.map((transaction) => (
							<TransactionRow
								key={transaction.id}
								transaction={transaction}
								account={accountById.get(transaction.accountId)}
								category={
									transaction.categoryId
										? categoryById.get(transaction.categoryId)
										: undefined
								}
								onOpen={() => onOpen(transaction)}
							/>
						))}
					</ul>
				</section>
			))}
		</div>
	)
}
