import type { Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	value: Currency
	currencies: readonly Currency[]
	onChange: (currency: Currency) => void
}

/** Which currency tints the calendar; shown only with accounts in more than one. */
export function CurrencySwitch({ value, currencies, onChange }: Props) {
	if (currencies.length < 2) return null

	return (
		<fieldset className="flex items-center gap-0.5 rounded-lg bg-muted p-0.5">
			<legend className="sr-only">Show the calendar in</legend>
			{currencies.map((currency) => (
				<button
					key={currency}
					type="button"
					data-testid={C.currency(currency)}
					aria-pressed={currency === value}
					onClick={() => onChange(currency)}
					className={cn(
						'h-6 rounded-md px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
						currency === value
							? 'bg-background text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground',
					)}
				>
					{currency}
				</button>
			))}
		</fieldset>
	)
}
