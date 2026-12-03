import { describe, expect, test } from 'bun:test'
import {
	currencySymbol,
	formatCellMoney,
	formatNet,
	formatSigned,
	formatWholeIncome,
	formatWholeMoney,
	formatWholeNet,
} from './cell-money'

// Bun's Intl uses en-US here, like the e2e specs.
describe('cell money', () => {
	test('rounds to whole units', () => {
		expect(formatWholeMoney(120_000, 'EUR')).toBe('€1,200')
		expect(formatWholeMoney(4_090, 'EUR')).toBe('€41')
		expect(formatWholeIncome(5_000, 'EUR')).toBe('+€50')
		expect(formatWholeNet(-263_500, 'UAH')).toBe('-₴2,635')
		expect(formatWholeNet(0, 'UAH')).toBe('₴0')
	})

	test('keeps cents below 100 in a day cell', () => {
		expect(formatCellMoney(4_090, 'EUR')).toBe('€40.90')
		expect(formatCellMoney(9_999, 'EUR')).toBe('€99.99')
		expect(formatCellMoney(10_000, 'EUR')).toBe('€100')
		expect(formatCellMoney(231_500, 'UAH')).toBe('₴2,315')
	})

	test('gives the currency’s sign', () => {
		expect(currencySymbol('EUR')).toBe('€')
		expect(currencySymbol('UAH')).toBe('₴')
	})

	test('gives nothing no sign', () => {
		expect(formatSigned('expense', 0, 'EUR')).toBe('€0.00')
		expect(formatSigned('expense', 1_250, 'EUR')).toBe('-€12.50')
		expect(formatNet(-3_000, 'EUR')).toBe('-€30.00')
		expect(formatNet(124_791, 'EUR')).toBe('+€1,247.91')
		expect(formatNet(0, 'EUR')).toBe('€0.00')
	})
})
