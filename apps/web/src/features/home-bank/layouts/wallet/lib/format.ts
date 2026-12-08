import type { Currency } from '@my-time/contracts'
import { formatSignedMoney } from '../../../lib/format-money'

/** A day's or a month's net with its sign: "+€2,100.00", "-€40.90". */
export function formatNet(minor: number, currency: Currency): string {
	return formatSignedMoney(
		minor < 0 ? 'expense' : 'income',
		Math.abs(minor),
		currency,
	)
}

const symbols = new Map<Currency, string>()

/** "€", "$", "₴": shown before the amount being typed. */
export function currencySymbol(currency: Currency): string {
	let symbol = symbols.get(currency)
	if (!symbol) {
		const parts = new Intl.NumberFormat(undefined, {
			style: 'currency',
			currency,
			currencyDisplay: 'narrowSymbol',
		}).formatToParts(0)
		symbol = parts.find((p) => p.type === 'currency')?.value ?? currency
		symbols.set(currency, symbol)
	}
	return symbol
}
