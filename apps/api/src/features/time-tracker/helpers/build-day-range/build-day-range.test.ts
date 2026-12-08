import { describe, expect, it } from 'bun:test'
import { dayRange } from '@shared/time-zone'
import { buildDayRange } from './build-day-range'

const NOW = new Date('2026-01-15T12:00:00.000Z')
const DAYS = dayRange('Europe/Rome', NOW, 3)

describe('buildDayRange', () => {
	it('returns one entry per day, in order, dated at the day start', () => {
		const range = buildDayRange(DAYS, new Map())

		expect(range.map((d) => d.date)).toEqual([
			new Date('2026-01-14T23:00:00.000Z'),
			new Date('2026-01-13T23:00:00.000Z'),
			new Date('2026-01-12T23:00:00.000Z'),
		])
	})

	it('fills days with no data with zeroed stats', () => {
		const range = buildDayRange(DAYS.slice(0, 1), new Map())

		expect(range[0]).toEqual({
			date: DAYS[0].start,
			totalWorkSeconds: 0,
			sessionsCompleted: 0,
		})
	})

	it('fills in matching stats from byDay by date key', () => {
		const byDay = new Map([
			['2026-01-15', { totalWorkSeconds: 1800, sessionsCompleted: 2 }],
		])

		const range = buildDayRange(DAYS.slice(0, 1), byDay)

		expect(range[0]).toEqual({
			date: DAYS[0].start,
			totalWorkSeconds: 1800,
			sessionsCompleted: 2,
		})
	})
})
