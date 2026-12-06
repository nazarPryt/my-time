import { describe, expect, it } from 'bun:test'
import {
	gmtOffsetLabel,
	inTimeZone,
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
