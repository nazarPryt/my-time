import { formatMinorAsAmount, parseAmountToMinor } from '@my-time/contracts'

/** What the phone keypad, or a key on a computer, does to the amount. */
export type AmountKey =
	| '0'
	| '1'
	| '2'
	| '3'
	| '4'
	| '5'
	| '6'
	| '7'
	| '8'
	| '9'
	| '.'
	| 'backspace'

/** The keypad, row by row: 1 2 3 / 4 5 6 / 7 8 9 / . 0 ⌫. */
export const KEYPAD_KEYS: readonly AmountKey[] = [
	'1',
	'2',
	'3',
	'4',
	'5',
	'6',
	'7',
	'8',
	'9',
	'.',
	'0',
	'backspace',
]

// parseAmountToMinor reads at most 10 digits before the point and 2 after.
const MAX_UNITS = 10
const MAX_CENTS = 2

/**
 * The amount after one key. Digits stop at 10 before the point and 2 after,
 * a second point is ignored, and a lone "0" is replaced by the next digit.
 */
export function pressAmountKey(amount: string, key: AmountKey): string {
	if (key === 'backspace') return amount.slice(0, -1)
	if (key === '.') {
		if (amount.includes('.')) return amount
		return `${amount || '0'}.`
	}
	const [units = '', cents] = amount.split('.')
	if (cents !== undefined)
		return cents.length < MAX_CENTS ? amount + key : amount
	if (units === '0') return key
	if (units.length >= MAX_UNITS) return amount
	return amount + key
}

/** The key a keyboard key means, or null. A comma is the point too. */
export function amountKeyOf(key: string): AmountKey | null {
	if (key === 'Backspace') return 'backspace'
	if (key === '.' || key === ',') return '.'
	if (/^\d$/.test(key)) return key as AmountKey
	return null
}

/** 1250 → "12.50", 1200 → "12": how an amount being edited starts. */
export function amountText(minor: number): string {
	return formatMinorAsAmount(minor).replace(/\.00$/, '')
}

/** What was typed, in cents; null unless it is above 0. "12." counts as 12. */
export function amountToMinor(amount: string): number | null {
	const minor = parseAmountToMinor(amount.replace(/\.$/, ''))
	return minor !== null && minor > 0 ? minor : null
}

/** Pasted text as an amount ("12,5" → "12.50"), or null when it is not one. */
export function amountFromText(text: string): string | null {
	const minor = amountToMinor(text.trim())
	return minor === null ? null : amountText(minor)
}
