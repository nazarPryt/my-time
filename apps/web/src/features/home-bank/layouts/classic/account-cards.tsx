import type { BankAccount } from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'
import { AccountCard } from './account-card'

type Props = {
	accounts: BankAccount[]
	onAdd: () => void
	onRename: (account: BankAccount) => void
	onDelete: (account: BankAccount) => void
}

export function AccountCards({ accounts, onAdd, onRename, onDelete }: Props) {
	return (
		<section
			aria-label="Accounts"
			data-testid={T.accounts}
			className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
		>
			{accounts.map((account) => (
				<AccountCard
					key={account.id}
					account={account}
					onRename={() => onRename(account)}
					onDelete={() => onDelete(account)}
				/>
			))}
			<button
				type="button"
				data-testid={T.addAccount}
				onClick={onAdd}
				className="min-h-14 sm:min-h-24 rounded-xl border border-dashed border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors flex items-center justify-center gap-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
			>
				<Plus className="size-4" />
				New account
			</button>
		</section>
	)
}
