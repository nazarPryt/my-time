import {
	type BankTransaction,
	type Currency,
	DEFAULT_CURRENCY,
} from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { currentMonth } from '../../../lib/month'
import type { HomeBank } from '../../../model/use-home-bank'
import { useHomeBankTelegram } from '../../../model/use-home-bank-telegram'
import { TelegramCard } from '../../../ui/telegram-card'
import {
	accountCurrencies,
	inCurrency,
	moneyFlow,
	topSpending,
} from '../lib/account-numbers'
import { formatNet } from '../lib/format'
import { monthTitle } from '../lib/months'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { Chip } from './chip'
import { FlowBars, TopSpending } from './panel-parts'

type Props = {
	bank: HomeBank
	/** The month's transactions of every account. */
	transactions: BankTransaction[]
	onNewAccount: () => void
}

/** With no card chosen: the month in one currency, Telegram, and a new account. */
export function AllAccountsPanel({ bank, transactions, onNewAccount }: Props) {
	const telegram = useHomeBankTelegram()

	const [picked, setPicked] = useState<Currency | null>(null)

	const currencies = accountCurrencies(bank.accounts)
	const currency =
		picked && currencies.includes(picked)
			? picked
			: (currencies[0] ?? DEFAULT_CURRENCY)
	const rows = inCurrency(transactions, bank.accounts, currency)
	const flow = moneyFlow(rows)
	const net = flow.incomeMinor - flow.expenseMinor

	return (
		<>
			<Card data-testid={W.panel} className="gap-0 p-[18px]">
				<div className="flex items-start justify-between gap-2">
					<h3 data-testid={W.panelTitle} className="text-base font-semibold">
						{monthTitle(bank.month, currentMonth())} in {currency}
					</h3>
					{currencies.length > 1 && (
						<fieldset className="flex gap-1">
							<legend className="sr-only">Currency</legend>
							{currencies.map((option) => (
								<Chip
									key={option}
									data-testid={W.panelCurrency(option)}
									aria-pressed={option === currency}
									onClick={() => setPicked(option)}
									className="h-6 px-2 text-[11px]"
								>
									{option}
								</Chip>
							))}
						</fieldset>
					)}
				</div>
				<p
					data-testid={W.panelBig}
					className={cn(
						'mt-1.5 mb-0.5 text-[28px] font-semibold tracking-tight tabular-nums',
						net < 0 && 'text-destructive',
					)}
				>
					{formatNet(net, currency)}
				</p>
				<p className="text-[12.5px] text-muted-foreground">
					{net < 0 ? 'more out than in' : 'left over after spending'}
				</p>

				<FlowBars flow={flow} currency={currency} />
				<TopSpending
					rows={topSpending(rows, bank.categories)}
					currency={currency}
				/>

				<div className="border-t border-border pt-3.5">
					<Button
						variant="outline"
						size="sm"
						data-testid={W.newAccount}
						onClick={onNewAccount}
					>
						<Plus />
						New account
					</Button>
				</div>
			</Card>
			<TelegramCard telegram={telegram} />
		</>
	)
}
