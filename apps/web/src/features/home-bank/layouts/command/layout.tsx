import { useHomeBankTelegram } from '../../model/use-home-bank-telegram'
import { TelegramCard } from '../../ui/telegram-card'
import type { HomeBankLayoutProps } from '../layout-contract'
import { useCommandBar } from './model/use-command-bar'
import { COMMAND_TEST_IDS as T } from './test-ids'
import { AccountsCard } from './ui/accounts-card'
import { CheatSheet } from './ui/cheat-sheet'
import { CommandBar } from './ui/command-bar'
import { MonthLedgerArea, MonthTilesArea } from './ui/month-area'

/**
 * Command Bar: one line to type a transaction ("12.50 groceries cash
 * yesterday"), the month's tiles, a dense ledger, and the accounts and the
 * syntax beside it. On a phone the bar docks at the bottom of the screen.
 */
export function Layout({ bank }: HomeBankLayoutProps) {
	const bar = useCommandBar(bank)
	const telegram = useHomeBankTelegram()

	return (
		<div
			data-testid={T.layout}
			className="@container mx-auto max-w-[1200px] pb-44 md:pb-0"
		>
			<CommandBar bar={bar} />
			<MonthTilesArea bank={bank} />
			<div className="grid items-start gap-5 @4xl:grid-cols-[minmax(0,1fr)_300px]">
				<MonthLedgerArea bank={bank} bar={bar} />
				<aside className="flex flex-col gap-4">
					<AccountsCard accounts={bank.accounts} />
					<CheatSheet />
					<TelegramCard telegram={telegram} />
				</aside>
			</div>
		</div>
	)
}
