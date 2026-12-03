import { cn } from '@/shared/lib/cn'
import { currencySymbol } from '../lib/money'
import type { Composer } from '../model/use-composer'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { FieldMessage } from './field-message'

type Props = {
	composer: Composer
	/** Shows the `N` hint; only a keyboard user beside the list needs it. */
	inline: boolean
}

/** The big amount field; `N` jumps here from anywhere on the page. */
export function AmountBox({ composer, inline }: Props) {
	const { draft, account, errors } = composer
	const income = draft.kind === 'income'

	return (
		<div className="mt-3">
			<div
				className={cn(
					'flex h-16 items-center gap-1.5 rounded-xl border border-input bg-input/20 px-3.5 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50',
					errors.amount && 'border-destructive',
					income && 'text-green-600 dark:text-green-400',
				)}
			>
				<span
					aria-hidden
					className={cn(
						'text-[26px] font-medium',
						!income && 'text-muted-foreground',
					)}
				>
					{account ? currencySymbol(account.currency) : ''}
				</span>
				<input
					ref={composer.amountRef}
					data-testid={T.amount}
					aria-label="Amount"
					aria-invalid={!!errors.amount}
					inputMode="decimal"
					autoComplete="off"
					placeholder="0.00"
					value={draft.amount}
					onChange={(event) => composer.setAmount(event.target.value)}
					className="min-w-0 flex-1 bg-transparent text-[32px] font-semibold tracking-tight tabular-nums outline-none placeholder:text-muted-foreground/60"
				/>
				{inline && (
					<kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-b-2 border-input px-1 font-mono text-[11px] text-muted-foreground">
						N
					</kbd>
				)}
			</div>
			<FieldMessage testId={T.amountError}>{errors.amount}</FieldMessage>
		</div>
	)
}
