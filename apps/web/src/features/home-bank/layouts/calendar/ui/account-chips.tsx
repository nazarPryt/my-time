import type { BankAccount } from '@my-time/contracts'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { Chip } from './chip'

interface Props {
	accounts: readonly BankAccount[]
	value: string
	onChange: (account: BankAccount) => void
}

/** Which account the money leaves or lands in; the currency shows when there are several. */
export function AccountChips({ accounts, value, onChange }: Props) {
	const mixed = new Set(accounts.map((a) => a.currency)).size > 1

	return (
		<fieldset className="flex flex-wrap items-center gap-1.5">
			<legend className="sr-only">Account</legend>
			<span aria-hidden className="mr-0.5 text-xs text-muted-foreground">
				Account
			</span>
			{accounts.map((account) => (
				<Chip
					key={account.id}
					data-testid={C.account(account.id)}
					selected={account.id === value}
					onClick={() => onChange(account)}
				>
					{account.name}
					{mixed && (
						<span className="text-muted-foreground">{account.currency}</span>
					)}
				</Chip>
			))}
		</fieldset>
	)
}
