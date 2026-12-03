import type { BankAccount } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { formatMoney } from '../../../lib/format-money'
import { accountShare, balances } from '../lib/balances'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { AccountRow } from './account-row'

interface Props {
	accounts: BankAccount[]
	onAdd: () => void
	onRename: (account: BankAccount) => void
	onDelete: (account: BankAccount) => void
}

/** What every account holds today, the total in the default account's currency first. */
export function BalanceCard({ accounts, onAdd, onRename, onDelete }: Props) {
	const { main, others } = balances(accounts)

	return (
		<Card
			data-testid={I.balance}
			aria-label="Accounts"
			className="gap-0 rounded-2xl p-4 sm:p-4.5"
		>
			<p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
				Total balance
			</p>
			<p
				data-testid={I.balanceTotal}
				className="mt-1 text-[26px] font-semibold tracking-[-0.02em] text-foreground"
			>
				{formatMoney(main.totalMinor, main.currency)}
			</p>
			{others.map((other) => (
				<p key={other.currency} className="text-[12.5px] text-muted-foreground">
					+ {formatMoney(other.totalMinor, other.currency)} in {other.currency}
				</p>
			))}
			<ul className="-mx-2.5 mt-3.5 space-y-0.5">
				{accounts.map((account) => (
					<AccountRow
						key={account.id}
						account={account}
						share={accountShare(account, main)}
						onRename={() => onRename(account)}
						onDelete={() => onDelete(account)}
					/>
				))}
			</ul>
			<Button
				variant="ghost"
				size="sm"
				data-testid={I.addAccount}
				onClick={onAdd}
				className="mt-2 -ml-2.5 self-start text-muted-foreground"
			>
				<Plus />
				New account
			</Button>
		</Card>
	)
}
