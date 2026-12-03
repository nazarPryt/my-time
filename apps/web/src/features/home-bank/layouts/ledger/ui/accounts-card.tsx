import type { BankAccount } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { formatMoney } from '../../../lib/format-money'
import { balanceTotals } from '../lib/money'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { AccountRow } from './account-row'

type Props = {
	accounts: BankAccount[]
	/** Why the last delete was refused. */
	error: string | null
	onAdd: () => void
	onRename: (account: BankAccount) => void
	onDelete: (account: BankAccount) => void
}

export function AccountsCard({
	accounts,
	error,
	onAdd,
	onRename,
	onDelete,
}: Props) {
	const totals = balanceTotals(accounts)
		.map((total) => formatMoney(total.minor, total.currency))
		.join(' · ')

	return (
		<section
			aria-label="Accounts"
			data-testid={T.accounts}
			className="rounded-xl bg-card p-1.5 pb-2 ring-1 ring-foreground/10"
		>
			<div className="flex items-center justify-between gap-3 px-3 pt-2.5 pb-1.5">
				<h2 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
					Accounts
				</h2>
				<span className="truncate text-xs text-muted-foreground tabular-nums">
					{totals}
				</span>
			</div>
			<ul>
				{accounts.map((account) => (
					<AccountRow
						key={account.id}
						account={account}
						onRename={() => onRename(account)}
						onDelete={() => onDelete(account)}
					/>
				))}
			</ul>
			{error && (
				<p
					data-testid={T.accountError}
					role="alert"
					className="px-3 pt-1 text-sm text-destructive"
				>
					{error}
				</p>
			)}
			<Button
				variant="ghost"
				size="sm"
				data-testid={T.addAccount}
				onClick={onAdd}
				className="mx-1.5 mt-1 text-muted-foreground"
			>
				<Plus />
				New account
			</Button>
		</section>
	)
}
