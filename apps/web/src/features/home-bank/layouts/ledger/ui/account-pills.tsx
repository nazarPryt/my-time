import type { BankAccount } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { formatMoney } from '../../../lib/format-money'
import { LEDGER_TEST_IDS as T } from '../test-ids'

/** The balances at a glance on a narrow screen. */
export function AccountPills({ accounts }: { accounts: BankAccount[] }) {
	return (
		<ul
			data-testid={T.pills}
			aria-label="Balances"
			className="-mx-4 mb-3.5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:-mx-8 md:px-8"
		>
			{accounts.map((account) => (
				<li
					key={account.id}
					data-testid={T.pill(account.id)}
					className="shrink-0 rounded-xl border border-border bg-card px-3 py-2"
				>
					<div className="text-xs text-muted-foreground">{account.name}</div>
					<div
						className={cn(
							'font-semibold tabular-nums',
							account.balanceMinor < 0 && 'text-destructive',
						)}
					>
						{formatMoney(account.balanceMinor, account.currency)}
					</div>
				</li>
			))}
		</ul>
	)
}
