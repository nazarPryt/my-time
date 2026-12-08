import { describe, expect, it } from 'bun:test'
import {
	calendarDay,
	dateKey,
	dayFor,
	dayRange,
	monthKey,
	monthRange,
} from './calendar'

const ROME = 'Europe/Rome'
// UTC+14: the first place where a new day starts.
const KIRITIMATI = 'Pacific/Kiritimati'
const HOUR_MS = 3_600_000

function hours(day: { start: Date; end: Date }): number {
	return (day.end.getTime() - day.start.getTime()) / HOUR_MS
}

describe('dayFor', () => {
	it('gives the day in the account timezone, not the server one', () => {
		const now = new Date('2026-06-10T23:30:00Z')

		expect(dayFor(ROME, now)).toEqual({
			date: '2026-06-11',
			start: new Date('2026-06-10T22:00:00Z'),
			end: new Date('2026-06-11T22:00:00Z'),
		})
		expect(dayFor('UTC', now).date).toBe('2026-06-10')
		expect(dayFor('America/New_York', now).date).toBe('2026-06-10')
	})

	it('puts a far timezone a day ahead', () => {
		const now = new Date('2026-06-10T10:30:00Z')

		expect(dayFor(KIRITIMATI, now)).toEqual({
			date: '2026-06-11',
			start: new Date('2026-06-10T10:00:00Z'),
			end: new Date('2026-06-11T10:00:00Z'),
		})
	})

	it('has 23 hours on the day clocks go forward', () => {
		const day = dayFor(ROME, new Date('2026-03-29T12:00:00Z'))

		expect(day.date).toBe('2026-03-29')
		expect(day.start).toEqual(new Date('2026-03-28T23:00:00Z'))
		expect(hours(day)).toBe(23)
	})

	it('has 25 hours on the day clocks go back', () => {
		const day = dayFor(ROME, new Date('2026-10-25T12:00:00Z'))

		expect(day.date).toBe('2026-10-25')
		expect(day.start).toEqual(new Date('2026-10-24T22:00:00Z'))
		expect(hours(day)).toBe(25)
	})

	it('returns plain Dates that serialize in UTC', () => {
		const { start } = dayFor(ROME, new Date('2026-06-10T12:00:00Z'))

		expect(JSON.stringify(start)).toBe('"2026-06-09T22:00:00.000Z"')
	})
})

describe('dateKey', () => {
	it('names the day an instant falls on in the timezone', () => {
		const instant = new Date('2026-12-31T23:30:00Z')

		expect(dateKey(instant, 'UTC')).toBe('2026-12-31')
		expect(dateKey(instant, ROME)).toBe('2027-01-01')
		expect(dateKey(instant, 'America/Los_Angeles')).toBe('2026-12-31')
	})
})

describe('monthKey', () => {
	it('names the month an instant falls in in the timezone', () => {
		const instant = new Date('2026-11-30T23:30:00Z')

		expect(monthKey(instant, 'UTC')).toBe('2026-11')
		expect(monthKey(instant, ROME)).toBe('2026-12')
		expect(monthKey(instant, 'America/Los_Angeles')).toBe('2026-11')
	})
})

describe('calendarDay', () => {
	it('gives the instants of a named day', () => {
		expect(calendarDay(ROME, '2026-10-25')).toEqual({
			date: '2026-10-25',
			start: new Date('2026-10-24T22:00:00Z'),
			end: new Date('2026-10-25T23:00:00Z'),
		})
	})
})

describe('dayRange', () => {
	it('lists days ending with today, most recent first, across a DST change', () => {
		const days = dayRange(ROME, new Date('2026-03-30T08:00:00Z'), 3)

		expect(days.map((day) => day.date)).toEqual([
			'2026-03-30',
			'2026-03-29',
			'2026-03-28',
		])
		expect(days.map(hours)).toEqual([24, 23, 24])
		expect(days[1].end).toEqual(days[0].start)
		expect(days[2].end).toEqual(days[1].start)
	})
})

describe('monthRange', () => {
	it('starts and ends at midnight in the timezone', () => {
		expect(monthRange(ROME, 2026, 10)).toEqual({
			start: new Date('2026-09-30T22:00:00Z'),
			end: new Date('2026-10-31T23:00:00Z'),
		})
		expect(monthRange(KIRITIMATI, 2026, 12)).toEqual({
			start: new Date('2026-11-30T10:00:00Z'),
			end: new Date('2026-12-31T10:00:00Z'),
		})
	})
})
