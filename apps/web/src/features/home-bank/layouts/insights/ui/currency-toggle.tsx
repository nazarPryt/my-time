import type { Currency } from '@my-time/contracts'
import { cn } from '@/shared/lib/cn'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	currencies: Currency[]
	value: Currency
	onChange: (currency: Currency) => void
}

/** Which currency the numbers below are in; there is no conversion. */
export function CurrencyToggle({ currencies, value, onChange }: Props) {
	return (
		<fieldset className="flex h-10 gap-0.5 rounded-[10px] border border-border bg-background/70 p-[3px] dark:bg-black/20">
			<legend className="sr-only">Currency</legend>
			{currencies.map((currency) => (
				<button
					key={currency}
					type="button"
					data-testid={I.currency(currency)}
					aria-pressed={currency === value}
					onClick={() => onChange(currency)}
					className={cn(
						'rounded-[7px] px-2 text-xs sm:px-2.5 font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
						currency === value
							? 'bg-muted text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground',
					)}
				>
					{currency}
				</button>
			))}
		</fieldset>
	)
}
