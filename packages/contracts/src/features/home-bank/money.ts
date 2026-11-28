import { z } from 'zod'

// Every currency here has 2 decimal places, so 1 unit is always 100 minor units.
export const HOME_BANK_CURRENCIES = [
	'EUR',
	'USD',
	'GBP',
	'CHF',
	'PLN',
	'UAH',
] as const

export const CurrencySchema = z.enum(HOME_BANK_CURRENCIES)
export type Currency = z.infer<typeof CurrencySchema>

export const DEFAULT_CURRENCY: Currency = 'EUR'

const MINOR_PER_UNIT = 100

// Far above any personal amount and far below Number.MAX_SAFE_INTEGER.
export const MAX_AMOUNT_MINOR = 999_999_999_999

/** A transaction amount: always positive, the transaction's kind gives the direction. */
export const AmountMinorSchema = z
	.number()
	.int()
	.positive()
	.max(MAX_AMOUNT_MINOR)

/** A balance can be zero or negative (an overdrawn card). */
export const BalanceMinorSchema = z
	.number()
	.int()
	.min(-MAX_AMOUNT_MINOR)
	.max(MAX_AMOUNT_MINOR)

const AMOUNT_PATTERN = /^(-)?(\d{1,10})(?:[.,](\d{1,2}))?$/

/**
 * Reads what a person types ("12.5", "12,50", "-3", "1000") as integer cents.
 * Returns null for anything else, such as "1.234", "1 000" or "€12".
 */
export function parseAmountToMinor(text: string): number | null {
	const match = AMOUNT_PATTERN.exec(text.trim())
	if (!match) return null
	const [, minus, units = '', cents = ''] = match
	const minor = Number(units) * MINOR_PER_UNIT + Number(cents.padEnd(2, '0'))
	if (minor === 0) return 0
	return minus ? -minor : minor
}

/** 1250 → "12.50", -305 → "-3.05": the value an amount field starts with. */
export function formatMinorAsAmount(minor: number): string {
	const sign = minor < 0 ? '-' : ''
	const abs = Math.abs(minor)
	const units = Math.floor(abs / MINOR_PER_UNIT)
	const cents = String(abs % MINOR_PER_UNIT).padStart(2, '0')
	return `${sign}${units}.${cents}`
}
