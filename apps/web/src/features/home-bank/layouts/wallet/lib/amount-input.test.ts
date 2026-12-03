import { describe, expect, test } from 'bun:test'
import {
	type AmountKey,
	amountFromText,
	amountKeyOf,
	amountText,
	amountToMinor,
	pressAmountKey,
} from './amount-input'

/** The amount after pressing `keys` one by one from empty. */
function typed(keys: AmountKey[], from = ''): string {
	return keys.reduce(pressAmountKey, from)
}

describe('pressAmountKey', () => {
	test('appends digits', () => {
		expect(typed(['1', '2', '5'])).toBe('125')
	})

	test('a point starts the cents, "0." when nothing is typed yet', () => {
		expect(typed(['1', '2', '.', '5'])).toBe('12.5')
		expect(typed(['.', '5'])).toBe('0.5')
	})

	test('ignores a second point', () => {
		expect(typed(['1', '.', '.', '2'])).toBe('1.2')
	})

	test('stops at two decimals', () => {
		expect(typed(['9', '.', '9', '9', '9'])).toBe('9.99')
	})

	test('a lone zero is replaced, not led', () => {
		expect(typed(['0', '0', '7'])).toBe('7')
		expect(typed(['0', '.', '0', '5'])).toBe('0.05')
	})

	test('stops at 10 digits before the point, but still takes cents', () => {
		const ten = '1234567890'
		expect(pressAmountKey(ten, '1')).toBe(ten)
		expect(typed(['.', '4', '2'], ten)).toBe('1234567890.42')
	})

	test('backspace removes the last character, and nothing when empty', () => {
		expect(typed(['1', '2', '.', '5', 'backspace'])).toBe('12.')
		expect(typed(['1', '2', '.', '5', 'backspace', 'backspace'])).toBe('12')
		expect(typed(['backspace'])).toBe('')
	})
})

describe('amountKeyOf', () => {
	test.each([
		['7', '7'],
		['0', '0'],
		['.', '.'],
		[',', '.'],
		['Backspace', 'backspace'],
	])('reads %p as %p', (key, expected) => {
		expect(amountKeyOf(key)).toBe(expected as AmountKey)
	})

	test.each(['a', 'Enter', '-', 'F1', '10'])('ignores %p', (key) => {
		expect(amountKeyOf(key)).toBeNull()
	})
})

describe('amountToMinor', () => {
	test.each([
		['12', 1_200],
		['12.', 1_200],
		['12.5', 1_250],
		['0.05', 5],
	])('reads %p as %p cents', (amount, minor) => {
		expect(amountToMinor(amount)).toBe(minor)
	})

	test.each(['', '0', '0.', '0.00', '.'])('has no amount in %p', (amount) => {
		expect(amountToMinor(amount)).toBeNull()
	})
})

describe('amountText and amountFromText', () => {
	test('an edit starts without empty cents', () => {
		expect(amountText(1_200)).toBe('12')
		expect(amountText(1_250)).toBe('12.50')
		expect(amountText(5)).toBe('0.05')
	})

	test('pasted text becomes an amount, or nothing', () => {
		expect(amountFromText(' 12,5 ')).toBe('12.50')
		expect(amountFromText('40')).toBe('40')
		expect(amountFromText('€12')).toBeNull()
		expect(amountFromText('-3')).toBeNull()
		expect(amountFromText('0')).toBeNull()
	})
})
