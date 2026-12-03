import { describe, expect, test } from 'bun:test'
import type { BankAccount } from '@my-time/contracts'
import {
	accountCurrencies,
	addTitle,
	dayTitle,
	gridCurrency,
	shiftDay,
	shownDay,
} from './calendar-days'

const TODAY = '2026-11-26'

describe('shownDay', () => {
	test('is the picked day while its month is shown', () => {
		expect(shownDay('2026-11', '2026-11-10', TODAY)).toBe('2026-11-10')
	})

	test('is today with nothing picked in today’s month', () => {
		expect(shownDay('2026-11', null, TODAY)).toBe(TODAY)
		expect(shownDay('2026-11', '2026-10-31', TODAY)).toBe(TODAY)
	})

	test('is the 1st of any other month', () => {
		expect(shownDay('2026-10', null, TODAY)).toBe('2026-10-01')
		expect(shownDay('2026-12', '2026-11-10', TODAY)).toBe('2026-12-01')
	})
})

test('shiftDay crosses months and years', () => {
	expect(shiftDay('2026-11-30', 1)).toBe('2026-12-01')
	expect(shiftDay('2026-01-01', -1)).toBe('2025-12-31')
})

describe('currencies', () => {
	const account = (currency: BankAccount['currency'], isDefault = false) =>
		({ currency, isDefault }) as BankAccount

	test('lists each once, the default account’s first', () => {
		expect(
			accountCurrencies([account('UAH'), account('EUR', true), account('EUR')]),
		).toEqual(['EUR', 'UAH'])
	})

	test('keeps a choice only while an account uses it', () => {
		expect(gridCurrency('UAH', ['EUR', 'UAH'])).toBe('UAH')
		expect(gridCurrency('USD', ['EUR', 'UAH'])).toBe('EUR')
		expect(gridCurrency(null, ['UAH'])).toBe('UAH')
	})
})

describe('titles', () => {
	test('name today and yesterday', () => {
		expect(dayTitle(TODAY, TODAY)).toEqual({
			long: 'Today, Thursday 26 November',
			short: 'Today · Thu 26 Nov',
		})
		expect(dayTitle('2026-11-25', TODAY).short).toBe('Yesterday · Wed 25 Nov')
		expect(dayTitle('2026-11-24', TODAY)).toEqual({
			long: 'Tuesday 24 November',
			short: 'Tue 24 Nov',
		})
	})

	test('say where an entry goes', () => {
		expect(addTitle(TODAY, TODAY)).toBe('Add to today')
		expect(addTitle('2026-11-25', TODAY)).toBe('Add to yesterday')
		expect(addTitle('2026-11-24', TODAY)).toBe('Add to Tue 24 Nov')
	})
})
