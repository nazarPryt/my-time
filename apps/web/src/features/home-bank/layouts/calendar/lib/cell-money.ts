import type { BankTransactionKind, Currency } from '@my-time/contracts'
import { formatMoney, formatSignedMoney } from '../../../lib/format-money'

const formatters = new Map<string, Intl.NumberFormat>()

function formatter(currency: Currency, signDisplay: 'auto' | 'always') {
	const key = `${currency}:${signDisplay}`
	let format = formatters.get(key)
	if (!format) {
		format = new Intl.NumberFormat(undefined, {
			style: 'currency',
			currency,
			currencyDisplay: 'narrowSymbol',
			signDisplay,
			minimumFractionDigits: 0,
			maximumFractionDigits: 0,
		})
		formatters.set(key, format)
	}
	return format
}

/** 120000 in EUR → "€1,200": a phone cell, a week total. */
export function formatWholeMoney(minor: number, currency: Currency): string {
	return formatter(currency, 'auto').format(minor / 100)
}

/** A net amount in whole units with its sign: "-₴2,635", "+€50", "€0". */
export function formatWholeNet(minor: number, currency: Currency): string {
	if (minor === 0) return formatWholeMoney(0, currency)
	return formatter(currency, 'always').format(minor / 100)
}

/** 5000 in EUR → "+€50": the income pill on a day. */
export function formatWholeIncome(minor: number, currency: Currency): string {
	return formatter(currency, 'always').format(minor / 100)
}

/** Exact below 100 ("€41.00"), whole from 100 up ("€1,200"), so a day cell never wraps. */
export function formatCellMoney(minor: number, currency: Currency): string {
	if (Math.abs(minor) >= 10_000) return formatWholeMoney(minor, currency)
	return formatMoney(minor, currency)
}

/** "€", "₴": shown before the amount being typed. */
export function currencySymbol(currency: Currency): string {
	const parts = formatter(currency, 'auto').formatToParts(0)
	return parts.find((part) => part.type === 'currency')?.value ?? currency
}

/** "+€12.50" or "-€12.50", but "€0.00" for nothing, which has no direction. */
export function formatSigned(
	kind: BankTransactionKind,
	minor: number,
	currency: Currency,
): string {
	if (minor === 0) return formatMoney(0, currency)
	return formatSignedMoney(kind, minor, currency)
}

/** A net amount with its sign: "+€1,247.91", "-€30.00", "€0.00". */
export function formatNet(minor: number, currency: Currency): string {
	return formatSigned(
		minor < 0 ? 'expense' : 'income',
		Math.abs(minor),
		currency,
	)
}
