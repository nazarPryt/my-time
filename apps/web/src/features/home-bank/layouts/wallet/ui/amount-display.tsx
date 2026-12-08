import type { BankTransactionKind, Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { currencySymbol } from '../lib/format'
import { WALLET_TEST_IDS as W } from '../test-ids'

type Props = {
	kind: BankTransactionKind
	/** As typed, "12.5". */
	amount: string
	currency: Currency
}

/**
 * The big amount. On a computer the drawer reads the keys typed (a caret
 * blinks and a hint says so); on a phone or a touch screen the keypad below
 * enters it.
 */
export function AmountDisplay({ kind, amount, currency }: Props) {
	const sign = kind === 'income' ? '+' : '−'

	return (
		<div className="pt-3 pb-1 text-center md:pt-[18px] md:pb-2">
			<output
				data-testid={W.amount}
				aria-label="Amount"
				aria-live="polite"
				className={cn(
					'block text-[44px] leading-[1.1] font-semibold tracking-[-0.04em] tabular-nums md:text-[52px]',
					kind === 'income' && 'text-green-400',
				)}
			>
				{sign}
				{currencySymbol(currency)}
				{amount || <span className="text-white/25">0</span>}
				<span
					aria-hidden
					className="ml-0.5 hidden h-11 w-0.5 animate-pulse bg-sidebar-primary align-[-6px] md:pointer-fine:inline-block"
				/>
			</output>
			<p className="mt-1 hidden text-xs text-muted-foreground md:pointer-fine:block">
				Just type the amount
			</p>
		</div>
	)
}
