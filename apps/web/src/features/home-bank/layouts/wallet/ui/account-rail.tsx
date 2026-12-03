import type { BankAccount } from '@my-time/contracts'
import { Plus, Wallet } from 'lucide-react'
import { formatMoney } from '../../../lib/format-money'
import { balancesByCurrency } from '../lib/account-numbers'
import { ALL_ACCOUNTS_BACKGROUND, cardStyle } from '../lib/card-style'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { WalletCard } from './wallet-card'

type Props = {
	accounts: BankAccount[]
	/** Null: "All accounts". */
	selectedId: string | null
	onSelect: (accountId: string | null) => void
	onNewAccount: () => void
}

function AllAccountsCard({
	accounts,
	selected,
	onSelect,
}: {
	accounts: BankAccount[]
	selected: boolean
	onSelect: () => void
}) {
	const [first, ...others] = balancesByCurrency(accounts)
	const count = `${accounts.length} ${accounts.length === 1 ? 'account' : 'accounts'}`
	const sub = [
		...others.map((b) => formatMoney(b.minor, b.currency)),
		count,
	].join(' · ')

	return (
		<WalletCard
			data-testid={W.allAccounts}
			selected={selected}
			background={ALL_ACCOUNTS_BACKGROUND}
			onClick={onSelect}
			className="border border-border"
		>
			<span className="relative flex items-center justify-between gap-2 text-sm font-semibold">
				All accounts
				<Wallet className="size-[18px] opacity-85" />
			</span>
			<span className="relative min-w-0">
				<span
					data-testid={W.allAccountsTotal}
					className="block truncate text-2xl font-semibold tracking-tight tabular-nums"
				>
					{first && formatMoney(first.minor, first.currency)}
				</span>
				<span className="block truncate text-xs opacity-75 tabular-nums">
					{sub}
				</span>
			</span>
		</WalletCard>
	)
}

function AccountCard({
	account,
	index,
	selected,
	onSelect,
}: {
	account: BankAccount
	index: number
	selected: boolean
	onSelect: () => void
}) {
	const { background, icon: Icon, balanceColor } = cardStyle(account, index)

	return (
		<WalletCard
			data-testid={W.card(account.id)}
			selected={selected}
			background={background}
			onClick={onSelect}
		>
			<span className="relative flex items-center justify-between gap-2 text-sm font-semibold">
				<span className="truncate">{account.name}</span>
				<Icon className="size-[18px] shrink-0 opacity-85" />
			</span>
			<span className="relative min-w-0">
				<span
					data-testid={W.cardBalance}
					style={{ color: balanceColor }}
					className="block truncate text-2xl font-semibold tracking-tight tabular-nums"
				>
					{formatMoney(account.balanceMinor, account.currency)}
				</span>
				<span className="flex items-center gap-2 text-xs opacity-75">
					{account.currency}
					{account.isDefault && (
						<span className="rounded-md bg-white/20 px-1.5 py-px text-[10.5px] font-semibold tracking-wide">
							DEFAULT
						</span>
					)}
				</span>
			</span>
		</WalletCard>
	)
}

/** Gradient cards that scroll sideways; choosing one filters the page to it. */
export function AccountRail({
	accounts,
	selectedId,
	onSelect,
	onNewAccount,
}: Props) {
	return (
		<section
			aria-label="Accounts"
			data-testid={W.rail}
			className="-mx-4 mb-1.5 flex snap-x snap-mandatory scroll-px-4 gap-3.5 overflow-x-auto px-4 pt-1.5 pb-3.5 sm:-mx-1.5 sm:scroll-px-1.5 sm:px-1.5"
		>
			<AllAccountsCard
				accounts={accounts}
				selected={selectedId === null}
				onSelect={() => onSelect(null)}
			/>
			{accounts.map((account, index) => (
				<AccountCard
					key={account.id}
					account={account}
					index={index}
					selected={account.id === selectedId}
					onSelect={() => onSelect(account.id)}
				/>
			))}
			<button
				type="button"
				data-testid={W.newAccountCard}
				onClick={onNewAccount}
				className="flex h-[160px] shrink-0 basis-[40%] snap-start items-center justify-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-input text-sm text-muted-foreground transition-colors outline-none hover:bg-muted/40 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 md:h-[146px] md:basis-[150px]"
			>
				<Plus className="size-4" />
				New account
			</button>
		</section>
	)
}
