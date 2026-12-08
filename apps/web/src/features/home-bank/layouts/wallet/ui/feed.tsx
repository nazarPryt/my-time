import type {
	BankAccount,
	BankTransaction,
	BankTransactionKind,
	Month,
} from '@my-time/contracts'
import { Plus, Wallet } from 'lucide-react'
import { Fragment } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { relativeDayLabel } from '../../../lib/day-label'
import { formatSignedMoney } from '../../../lib/format-money'
import { groupByDay } from '../../../lib/group-by-day'
import { currentMonth, todayIso } from '../../../lib/month'
import type { HomeBank } from '../../../model/use-home-bank'
import { HOME_BANK_TEST_IDS as T } from '../../../test-ids'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import { type CurrencyFlow, flowByCurrency } from '../lib/account-numbers'
import { formatNet } from '../lib/format'
import { monthTitle } from '../lib/months'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { FeedRow } from './feed-row'

const SKELETON_ROWS = ['w-2/5', 'w-1/3', 'w-1/2', 'w-1/4'] as const

type Props = {
	bank: HomeBank
	/** Null: every account. */
	account: BankAccount | null
	/** The month's transactions of the account (or all). */
	transactions: BankTransaction[]
	onAdd: (kind: BankTransactionKind) => void
	onEdit: (transaction: BankTransaction) => void
}

function FlowSummary({ flows }: { flows: CurrencyFlow[] }) {
	return (
		<p
			data-testid={W.feedFlow}
			className="flex flex-wrap gap-x-2.5 text-[13px] whitespace-nowrap tabular-nums"
		>
			{flows.map((flow, index) => (
				<Fragment key={flow.currency}>
					{index > 0 && <span className="text-muted-foreground">·</span>}
					{flow.incomeMinor > 0 && (
						<span className="text-green-600 dark:text-green-400">
							{formatSignedMoney('income', flow.incomeMinor, flow.currency)}
						</span>
					)}
					<span>
						{formatSignedMoney('expense', flow.expenseMinor, flow.currency)}
					</span>
				</Fragment>
			))}
		</p>
	)
}

function FeedSkeleton() {
	return (
		<SkeletonStatus
			label="Loading the month…"
			data-testid={T.monthLoading}
			className="py-2"
		>
			<Skeleton className="mx-[18px] mt-3 mb-2 h-3.5 w-16" />
			{SKELETON_ROWS.map((width) => (
				<div key={width} className="flex items-center gap-3.5 px-[18px] py-2.5">
					<Skeleton className="size-10 shrink-0 rounded-full" />
					<div className="min-w-0 flex-1 space-y-2">
						<Skeleton className={cn('h-3.5', width)} />
						<Skeleton className="h-3 w-24" />
					</div>
					<Skeleton className="h-4 w-16 shrink-0" />
				</div>
			))}
		</SkeletonStatus>
	)
}

function FeedEmpty({
	month,
	onAdd,
}: {
	month: Month
	onAdd: (kind: BankTransactionKind) => void
}) {
	const timeZone = useAccountTimeZone()

	return (
		<div
			data-testid={W.feedEmpty}
			className="flex flex-col items-center gap-3 px-5 py-12 text-center text-muted-foreground"
		>
			<Wallet className="size-7" />
			<p className="text-sm">
				No money moved here in {monthTitle(month, currentMonth(timeZone))}.
			</p>
			<Button
				size="sm"
				variant="outline"
				data-testid={W.feedAdd}
				onClick={() => onAdd('expense')}
			>
				<Plus />
				Add the first one
			</Button>
		</div>
	)
}

function FeedBody({ bank, account, transactions, onAdd, onEdit }: Props) {
	const timeZone = useAccountTimeZone()

	if (bank.monthLoading) return <FeedSkeleton />
	if (!bank.transactions) return null
	if (transactions.length === 0)
		return <FeedEmpty month={bank.month} onAdd={onAdd} />

	const today = todayIso(timeZone)
	const accountOf = (id: string) => bank.accounts.find((a) => a.id === id)
	const categoryOf = (id: string | null) =>
		bank.categories.find((c) => c.id === id)

	return (
		<div className="pb-2">
			{groupByDay(transactions, bank.accounts).map((group) => (
				<section key={group.day} data-testid={W.day} aria-label={group.day}>
					<h3 className="flex justify-between gap-3 px-4 pt-3.5 pb-1 text-[13px] font-semibold sm:px-[18px]">
						<span data-testid={W.dayLabel}>
							{relativeDayLabel(group.day, today)}
						</span>
						<span
							data-testid={W.dayTotal}
							className="text-xs font-normal text-muted-foreground tabular-nums"
						>
							{group.totals
								.map((total) => formatNet(total.netMinor, total.currency))
								.join(' · ')}
						</span>
					</h3>
					<ul>
						{group.transactions.map((transaction) => (
							<FeedRow
								key={transaction.id}
								transaction={transaction}
								account={accountOf(transaction.accountId)}
								category={categoryOf(transaction.categoryId)}
								showAccount={account === null}
								onEdit={() => onEdit(transaction)}
							/>
						))}
					</ul>
				</section>
			))}
		</div>
	)
}

/** The month's entries by day, newest first, for the chosen card. */
export function Feed(props: Props) {
	const timeZone = useAccountTimeZone()

	const { bank, account, transactions } = props

	const title = `${account?.name ?? 'All accounts'} · ${monthTitle(bank.month, currentMonth(timeZone))}`

	return (
		<section
			aria-label="Transactions"
			data-testid={W.feed}
			aria-busy={bank.monthDimmed}
			className={cn(
				'-mx-4 min-w-0 overflow-hidden border-y border-border bg-card transition-opacity sm:mx-0 sm:rounded-2xl sm:border',
				bank.monthDimmed && 'opacity-50',
			)}
		>
			<header className="flex flex-col gap-1 border-b border-border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-[18px]">
				<h2
					data-testid={W.feedTitle}
					className="truncate text-sm font-semibold"
				>
					{title}
				</h2>
				<FlowSummary flows={flowByCurrency(transactions, bank.accounts)} />
			</header>
			{bank.monthError && (
				<div className="border-b border-border px-4 py-3 sm:px-[18px]">
					<ErrorWithRetry
						testId={T.monthError}
						retryTestId={T.retryMonth}
						retrying={bank.retryingMonth}
						onRetry={bank.retryMonth}
					>
						{bank.monthError}
					</ErrorWithRetry>
				</div>
			)}
			<FeedBody {...props} />
		</section>
	)
}
