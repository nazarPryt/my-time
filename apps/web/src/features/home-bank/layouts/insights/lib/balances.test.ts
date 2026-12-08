import { describe, expect, test } from 'bun:test'
import type { BankAccount } from '@my-time/contracts'
import { accountShare, balances } from './balances'

const account = (
	id: string,
	currency: BankAccount['currency'],
	balanceMinor: number,
	isDefault = false,
) => ({ id, currency, balanceMinor, isDefault }) as BankAccount

describe('balances', () => {
	test('totals each currency, the default account’s first', () => {
		expect(
			balances([
				account('mono', 'UAH', 1_236_500),
				account('card', 'EUR', 284_320, true),
				account('cash', 'EUR', 6_450),
			]),
		).toEqual({
			main: { currency: 'EUR', totalMinor: 290_770 },
			others: [{ currency: 'UAH', totalMinor: 1_236_500 }],
		})
	})

	test('uses the first account’s currency without a default', () => {
		expect(balances([account('mono', 'UAH', 100)]).main).toEqual({
			currency: 'UAH',
			totalMinor: 100,
		})
	})
})

describe('accountShare', () => {
	const main = { currency: 'EUR' as const, totalMinor: 1_000 }

	test('is the account’s part of its currency’s total', () => {
		expect(accountShare(account('a', 'EUR', 250), main)).toBe(0.25)
	})

	test('stays between 0 and 1 for an overdrawn account', () => {
		expect(accountShare(account('a', 'EUR', -300), main)).toBe(0)
		expect(accountShare(account('a', 'EUR', 1_300), main)).toBe(1)
	})

	test('is null for another currency or nothing to split', () => {
		expect(accountShare(account('a', 'UAH', 250), main)).toBeNull()
		expect(
			accountShare(account('a', 'EUR', 0), { currency: 'EUR', totalMinor: 0 }),
		).toBeNull()
	})
})
