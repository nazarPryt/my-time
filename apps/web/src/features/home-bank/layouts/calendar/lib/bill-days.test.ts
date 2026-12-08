import { describe, expect, it } from 'bun:test'
import type { BankSubscription } from '@my-time/contracts'
import { billsByDay } from './bill-days'

const sub = (id: string, upcomingDueOn: string[]) =>
	({ id, upcomingDueOn }) as BankSubscription

describe('billsByDay', () => {
	it('lists every subscription on each of its upcoming days', () => {
		const vps = sub('vps', ['2026-12-01', '2027-01-01'])
		const phone = sub('phone', ['2026-12-01'])
		const days = billsByDay([vps, phone])
		expect(days.get('2026-12-01')).toEqual([vps, phone])
		expect(days.get('2027-01-01')).toEqual([vps])
		expect(days.has('2026-12-02')).toBe(false)
	})
})
