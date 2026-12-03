import type { BankAccount } from '@my-time/contracts'
import { currencySymbol } from '../lib/money'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { Chip } from './chip'

type Props = {
	accounts: BankAccount[]
	selectedId: string
	onPick: (id: string) => void
}

export function AccountChips({ accounts, selectedId, onPick }: Props) {
	// Only an account in another currency than the first one says which.
	const mainCurrency = accounts[0]?.currency

	return (
		<div className="flex flex-wrap gap-1.5">
			{accounts.map((account) => (
				<Chip
					key={account.id}
					on={account.id === selectedId}
					data-testid={T.account(account.id)}
					onClick={() => onPick(account.id)}
				>
					{account.name}
					{account.currency !== mainCurrency && (
						<span className="text-muted-foreground">
							{currencySymbol(account.currency)}
						</span>
					)}
				</Chip>
			))}
		</div>
	)
}
