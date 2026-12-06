import { expect, test } from 'bun:test'
import { dayFor } from '@shared/time-zone'
import { addMinutes, subMinutes } from 'date-fns'
import { groupCompletedWorkByDay } from './group-completed-work-by-day'
import { mergedWorkMilliseconds } from './merged-work'

test('nested and adjacent intervals merge, abandoned work is excluded, and days are clipped independently', () => {
	const timeZone = 'Europe/Rome'
	const midnight = dayFor(timeZone, new Date('2026-06-10T12:00:00Z')).start
	const sessions = [
		{
			type: 'work' as const,
			startedAt: subMinutes(midnight, 20),
			endedAt: addMinutes(midnight, 20),
			abandonedAt: null,
		},
		{
			type: 'work' as const,
			startedAt: subMinutes(midnight, 10),
			endedAt: addMinutes(midnight, 10),
			abandonedAt: null,
		},
		{
			type: 'work' as const,
			startedAt: addMinutes(midnight, 20),
			endedAt: addMinutes(midnight, 30),
			abandonedAt: null,
		},
		{
			type: 'work' as const,
			startedAt: addMinutes(midnight, 30),
			endedAt: addMinutes(midnight, 50),
			abandonedAt: midnight,
		},
	]
	expect(mergedWorkMilliseconds(sessions)).toBe(50 * 60_000)
	const days = groupCompletedWorkByDay(sessions, timeZone)
	expect(days.get('2026-06-09')?.totalWorkSeconds).toBe(20 * 60)
	expect(days.get('2026-06-10')?.totalWorkSeconds).toBe(30 * 60)
})
