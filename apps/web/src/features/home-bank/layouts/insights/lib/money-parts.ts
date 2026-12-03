import type { Currency } from '@my-time/contracts'

export interface MoneyParts {
	/** Sign, symbol and whole units: "+€1,247". */
	whole: string
	/** Decimal mark and cents: ".91"; empty for a currency without them. */
	fraction: string
	/** What some locales put after the number: " €". */
	after: string
}

const formatters = new Map<string, Intl.NumberFormat>()

function formatter(
	currency: Currency,
	options: Intl.NumberFormatOptions,
	locale?: string,
): Intl.NumberFormat {
	const key = `${locale}:${currency}:${JSON.stringify(options)}`
	let format = formatters.get(key)
	if (!format) {
		format = new Intl.NumberFormat(locale, {
			style: 'currency',
			currency,
			...options,
		})
		formatters.set(key, format)
	}
	return format
}

/** A signed amount split so the cents can be drawn smaller. `locale` is for tests; the browser's is used otherwise. */
export function moneyParts(
	minor: number,
	currency: Currency,
	locale?: string,
): MoneyParts {
	const parts = formatter(
		currency,
		{ signDisplay: 'always' },
		locale,
	).formatToParts(minor / 100)
	const decimal = parts.findIndex((p) => p.type === 'decimal')
	let lastNumber = parts.length - 1
	while (
		lastNumber > 0 &&
		parts[lastNumber]?.type !== 'fraction' &&
		parts[lastNumber]?.type !== 'integer'
	)
		lastNumber -= 1
	const join = (from: number, to?: number) =>
		parts
			.slice(from, to)
			.map((p) => p.value)
			.join('')

	if (decimal === -1)
		return {
			whole: join(0, lastNumber + 1),
			fraction: '',
			after: join(lastNumber + 1),
		}
	return {
		whole: join(0, decimal),
		fraction: join(decimal, lastNumber + 1),
		after: join(lastNumber + 1),
	}
}

/** Whole units only, for chart labels: "€1,200". */
export function formatRoundMoney(
	minor: number,
	currency: Currency,
	locale?: string,
): string {
	return formatter(
		currency,
		{ maximumFractionDigits: 0, minimumFractionDigits: 0 },
		locale,
	).format(Math.round(minor / 100))
}

/** The symbol typed amounts are in: "€", "₴". */
export function currencySymbol(currency: Currency, locale?: string): string {
	const parts = formatter(
		currency,
		{ currencyDisplay: 'narrowSymbol' },
		locale,
	).formatToParts(0)
	return parts.find((p) => p.type === 'currency')?.value ?? currency
}
