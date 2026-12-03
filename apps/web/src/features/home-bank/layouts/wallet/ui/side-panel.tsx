import type { BankAccount, BankTransaction } from '@my-time/contracts'
import type { HomeBank } from '../../../model/use-home-bank'
import type { AccountDelete } from '../model/use-account-delete'
import { AccountPanel } from './account-panel'
import { AllAccountsPanel } from './all-accounts-panel'

type Props = {
	bank: HomeBank
	/** Null: "All accounts". */
	account: BankAccount | null
	transactions: BankTransaction[]
	deleting: AccountDelete
	onRename: (account: BankAccount) => void
	onNewAccount: () => void
}

function PanelFor({
	bank,
	account,
	transactions,
	deleting,
	onRename,
	onNewAccount,
}: Props) {
	if (account) {
		return (
			<AccountPanel
				account={account}
				transactions={transactions}
				categories={bank.categories}
				deleting={deleting}
				onRename={() => onRename(account)}
			/>
		)
	}

	return (
		<AllAccountsPanel
			bank={bank}
			transactions={transactions}
			onNewAccount={onNewAccount}
		/>
	)
}

/** Beside the feed on a wide screen, under it on a narrow one. */
export function SidePanel(props: Props) {
	return (
		<aside aria-label="Account details" className="grid gap-4">
			<PanelFor {...props} />
		</aside>
	)
}
