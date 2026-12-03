import { describe, expect, test } from 'bun:test'
import type { BankAccount, BankCurrencyTotals } from '@my-time/contracts'
import { activeTotals, balanceTotals, currencySymbol, formatNet } from './money'

describe('formatNet', () => {
	test('always shows the sign', () => {
		expect(formatNet(1_250, 'EUR')).toBe(
			new Intl.NumberFormat(undefined, {
				style: 'currency',
				currency: 'EUR',
				signDisplay: 'always',
			}).format(12.5),
		)
		expect(formatNet(-300, 'EUR')).toContain('3.00')
		expect(formatNet(-300, 'EUR')).toMatch(/^-|−/)
		expect(formatNet(300, 'EUR')).toMatch(/^\+/)
	})
})

describe('currencySymbol', () => {
	test('is the narrow sign of the currency', () => {
		expect(currencySymbol('EUR', 'en-US')).toBe('€')
		expect(currencySymbol('USD', 'en-US')).toBe('$')
		expect(currencySymbol('UAH', 'en-US')).toBe('₴')
	})
})

describe('activeTotals', () => {
	const totals = (
		currency: 'EUR' | 'UAH' | 'USD',
		incomeMinor: number,
		expenseMinor: number,
	): BankCurrencyTotals => ({
		currency,
		incomeMinor,
		expenseMinor,
		netMinor: incomeMinor - expenseMinor,
	})

	test('drops currencies with nothing in or out', () => {
		const eur = totals('EUR', 100, 0)
		const uah = totals('UAH', 0, 0)
		const usd = totals('USD', 0, 50)
		expect(activeTotals([eur, uah, usd])).toEqual([eur, usd])
		expect(activeTotals([uah])).toEqual([])
	})
})

describe('balanceTotals', () => {
	const account = (currency: 'EUR' | 'UAH', balanceMinor: number) =>
		({ currency, balanceMinor }) as BankAccount

	test('sums the balances per currency in the order first seen', () => {
		expect(
			balanceTotals([
				account('EUR', 1_000),
				account('UAH', 50),
				account('EUR', -250),
			]),
		).toEqual([
			{ currency: 'EUR', minor: 750 },
			{ currency: 'UAH', minor: 50 },
		])
	})
})
