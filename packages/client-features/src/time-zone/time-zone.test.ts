import { describe, expect, it } from 'bun:test'
import {
	describeTimeZone,
	describeTimeZones,
	gmtOffsetLabel,
	inTimeZone,
	matchesTimeZone,
	monthIn,
	sameTimeZone,
	timeZoneNames,
	todayIn,
} from './time-zone'

const LATE_EVENING_UTC = new Date('2026-12-31T23:30:00Z')

describe('todayIn / monthIn', () => {
	it('gives the date in the account timezone, whatever the device says', () => {
		expect(todayIn('UTC', LATE_EVENING_UTC)).toBe('2026-12-31')
		expect(todayIn('Europe/Rome', LATE_EVENING_UTC)).toBe('2027-01-01')
		expect(monthIn('Europe/Rome', LATE_EVENING_UTC)).toBe('2027-01')
		expect(monthIn('America/Los_Angeles', LATE_EVENING_UTC)).toBe('2026-12')
	})
})

describe('inTimeZone', () => {
	it('reads date parts on the zone clock', () => {
		const date = inTimeZone(LATE_EVENING_UTC, 'Pacific/Kiritimati')
		expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([
			2027, 0, 1,
		])
	})
})

describe('sameTimeZone', () => {
	it('treats a name and itself as one zone', () => {
		expect(sameTimeZone('Europe/Rome', 'Europe/Rome')).toBe(true)
	})

	it('treats aliases as one zone', () => {
		expect(sameTimeZone('Asia/Calcutta', 'Asia/Kolkata')).toBe(true)
	})

	it('tells apart zones whose clocks differ at any time of year', () => {
		const january = new Date('2026-01-15Z')
		// Same offset in winter, DST on different dates.
		expect(sameTimeZone('Europe/London', 'Africa/Abidjan', january)).toBe(false)
		expect(sameTimeZone('Europe/Rome', 'Asia/Tokyo', january)).toBe(false)
	})
})

describe('gmtOffsetLabel', () => {
	it('follows DST and half-hour offsets', () => {
		expect(gmtOffsetLabel('Europe/Rome', new Date('2026-01-15Z'))).toBe('GMT+1')
		expect(gmtOffsetLabel('Europe/Rome', new Date('2026-07-15Z'))).toBe('GMT+2')
		expect(gmtOffsetLabel('America/St_Johns', new Date('2026-01-15Z'))).toBe(
			'GMT-3:30',
		)
		expect(gmtOffsetLabel('UTC', new Date('2026-01-15Z'))).toBe('GMT')
	})
})

describe('timeZoneNames', () => {
	it('lists known zones and keeps extra aliases choosable', () => {
		const names = timeZoneNames(['Europe/Kiev'])
		expect(names).toContain('Europe/Rome')
		expect(names).toContain('Europe/Kiev')
		expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
	})
})

const WINTER = new Date('2026-01-15Z')

describe('describeTimeZone', () => {
	it('turns IANA names into city, region and a readable name', () => {
		expect(
			describeTimeZone('America/Argentina/Buenos_Aires', WINTER),
		).toMatchObject({
			city: 'Buenos Aires',
			region: 'America · Argentina',
			offset: 'GMT-3',
			offsetMinutes: -180,
		})
		expect(describeTimeZone('Europe/Rome', WINTER).description).toBe(
			'Central European Time',
		)
		expect(describeTimeZone('UTC', WINTER)).toMatchObject({
			city: 'UTC',
			region: '',
			description: 'Coordinated Universal Time',
		})
	})
})

describe('describeTimeZones', () => {
	it('orders zones west to east', () => {
		const names = describeTimeZones(
			['Asia/Tokyo', 'Europe/Rome', 'America/New_York'],
			WINTER,
		).map((zone) => zone.name)
		expect(names).toEqual(['America/New_York', 'Europe/Rome', 'Asia/Tokyo'])
	})
})

describe('matchesTimeZone', () => {
	const rome = describeTimeZone('Europe/Rome', WINTER)
	const newYork = describeTimeZone('America/New_York', WINTER)
	const kolkata = describeTimeZone('Asia/Kolkata', WINTER)

	it('matches city, region and description words in any case', () => {
		expect(matchesTimeZone(newYork, 'new york')).toBe(true)
		expect(matchesTimeZone(newYork, 'New_York')).toBe(true)
		expect(matchesTimeZone(rome, 'central european')).toBe(true)
		expect(matchesTimeZone(rome, 'europe rome')).toBe(true)
		expect(matchesTimeZone(rome, 'tokyo')).toBe(false)
	})

	it('matches an abbreviation', () => {
		expect(matchesTimeZone(newYork, 'est')).toBe(true)
	})

	it('matches an exact offset, not ones that start the same', () => {
		expect(matchesTimeZone(rome, '+1')).toBe(true)
		expect(matchesTimeZone(rome, 'GMT+1')).toBe(true)
		expect(matchesTimeZone(rome, 'utc +01:00')).toBe(true)
		expect(matchesTimeZone(rome, '+10')).toBe(false)
		expect(matchesTimeZone(kolkata, '+5:30')).toBe(true)
		expect(matchesTimeZone(kolkata, '+0530')).toBe(true)
		expect(matchesTimeZone(kolkata, '+5')).toBe(false)
		expect(matchesTimeZone(newYork, '-5')).toBe(true)
	})

	it('matches everything for an empty search', () => {
		expect(matchesTimeZone(rome, '  ')).toBe(true)
	})
})
