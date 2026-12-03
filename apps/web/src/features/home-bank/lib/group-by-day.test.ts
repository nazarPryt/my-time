import { describe, expect, test } from 'bun:test'
import type { BankAccount, BankTransaction } from '@my-time/contracts'
import { groupByDay } from './group-by-day'

const account = (id: string, currency: BankAccount['currency']) =>
	({ id, currency }) as BankAccount

const entry = (
	id: string,
	occurredOn: string,
	kind: BankTransaction['kind'],
	amountMinor: number,
	accountId = 'eur',
) => ({ id, occurredOn, kind, amountMinor, accountId }) as BankTransaction

describe('groupByDay', () => {
	const accounts = [account('eur', 'EUR'), account('uah', 'UAH')]

	test('puts the newest day first and keeps each day’s order', () => {
		const groups = groupByDay(
			[
				entry('a', '2026-11-24', 'expense', 100),
				entry('b', '2026-11-26', 'expense', 200),
				entry('c', '2026-11-24', 'income', 50),
			],
			accounts,
		)
		expect(groups.map((g) => g.day)).toEqual(['2026-11-26', '2026-11-24'])
		expect(groups[1]?.transactions.map((t) => t.id)).toEqual(['a', 'c'])
	})

	test('totals each day per currency, income minus expenses', () => {
		const [day] = groupByDay(
			[
				entry('a', '2026-11-24', 'expense', 1250),
				entry('b', '2026-11-24', 'income', 500),
				entry('c', '2026-11-24', 'expense', 3000, 'uah'),
			],
			accounts,
		)
		expect(day?.totals).toEqual([
			{ currency: 'EUR', netMinor: -750 },
			{ currency: 'UAH', netMinor: -3000 },
		])
	})

	test('an entry of an unknown account is listed but not totalled', () => {
		const [day] = groupByDay(
			[entry('a', '2026-11-24', 'expense', 100, 'gone')],
			accounts,
		)
		expect(day?.transactions).toHaveLength(1)
		expect(day?.totals).toEqual([])
	})
})
