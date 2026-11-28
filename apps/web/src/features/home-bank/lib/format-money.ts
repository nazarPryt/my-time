import type { BankTransactionKind, Currency } from '@my-time/contracts'

const formatters = new Map<string, Intl.NumberFormat>()

function formatter(currency: Currency, signDisplay: 'auto' | 'always') {
	const key = `${currency}:${signDisplay}`
	let format = formatters.get(key)
	if (!format) {
		// The browser's locale decides "€12.50" vs "12,50 €".
		format = new Intl.NumberFormat(undefined, {
			style: 'currency',
			currency,
			signDisplay,
		})
		formatters.set(key, format)
	}
	return format
}

/** 1250 cents in EUR → "€12.50" (or "12,50 €", depending on the locale). */
export function formatMoney(minor: number, currency: Currency): string {
	return formatter(currency, 'auto').format(minor / 100)
}

/** Always shows the direction: "+€2,100.00" for income, "-€12.50" for an expense. */
export function formatSignedMoney(
	kind: BankTransactionKind,
	minor: number,
	currency: Currency,
): string {
	const signed = kind === 'income' ? minor : -minor
	return formatter(currency, 'always').format(signed / 100)
}
