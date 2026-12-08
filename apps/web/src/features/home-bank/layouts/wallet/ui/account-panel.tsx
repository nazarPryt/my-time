import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { formatMoney } from '../../../lib/format-money'
import {
	moneyFlow,
	surelyHasTransactions,
	topSpending,
} from '../lib/account-numbers'
import type { AccountDelete } from '../model/use-account-delete'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { FlowBars, TopSpending } from './panel-parts'

type Props = {
	account: BankAccount
	/** This account's transactions in the month on screen. */
	transactions: BankTransaction[]
	categories: BankCategory[]
	deleting: AccountDelete
	onRename: () => void
}

/** The chosen card: its balance, the month in and out, where money went, rename and delete. */
export function AccountPanel({
	account,
	transactions,
	categories,
	deleting,
	onRename,
}: Props) {
	const { currency } = account
	const locked = surelyHasTransactions(account, transactions)
	const error = deleting.errorFor === account.id ? deleting.error : null

	return (
		<Card data-testid={W.panel} className="gap-0 p-[18px]">
			<h3
				data-testid={W.panelTitle}
				className="flex min-w-0 items-center gap-2 text-base font-semibold"
			>
				<span className="truncate">{account.name}</span>
				{account.isDefault && <Badge variant="secondary">Default</Badge>}
			</h3>
			<p
				data-testid={W.panelBig}
				className={cn(
					'mt-1.5 mb-0.5 text-[28px] font-semibold tracking-tight tabular-nums',
					account.balanceMinor < 0 && 'text-destructive',
				)}
			>
				{formatMoney(account.balanceMinor, currency)}
			</p>
			<p className="text-[12.5px] text-muted-foreground">
				Started with {formatMoney(account.openingBalanceMinor, currency)}
			</p>

			<FlowBars flow={moneyFlow(transactions)} currency={currency} />
			<TopSpending
				rows={topSpending(transactions, categories)}
				currency={currency}
			/>

			<div className="flex flex-wrap gap-2 border-t border-border pt-3.5">
				<Button
					variant="outline"
					size="sm"
					data-testid={W.rename}
					onClick={onRename}
				>
					<Pencil />
					Rename
				</Button>
				<Button
					variant="ghost"
					size="sm"
					data-testid={W.deleteAccount}
					disabled={locked || deleting.pending}
					isLoading={deleting.pending}
					onClick={() => deleting.ask(account)}
					className="text-muted-foreground hover:text-destructive"
				>
					<Trash2 />
					Delete
				</Button>
			</div>
			{locked && (
				<p
					data-testid={W.deleteNote}
					className="mt-2 text-xs text-muted-foreground"
				>
					Only an account without transactions can be deleted.
				</p>
			)}
			{error && (
				<p
					data-testid={W.deleteError}
					role="alert"
					className="mt-2 text-xs text-destructive"
				>
					{error}
				</p>
			)}
		</Card>
	)
}
