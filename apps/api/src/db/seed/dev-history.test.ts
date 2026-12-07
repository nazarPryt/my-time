import { describe, expect, test } from 'bun:test'
import { dateKey, dayRange } from '@shared/time-zone'
import {
	seededRandom,
	workoutGoalHistory,
	workoutHistory,
	workSessionHistory,
} from './dev-history'

const ZONE = 'Europe/Rome'
const NOW = new Date('2026-12-07T10:00:00Z')
const PAST_DAYS = dayRange(ZONE, NOW, 61).slice(1)

describe('seededRandom', () => {
	test('repeats for the same seed and stays in [0, 1)', () => {
		const a = seededRandom('user-1')
		const b = seededRandom('user-1')
		const values = Array.from({ length: 100 }, () => a())
		expect(values).toEqual(Array.from({ length: 100 }, () => b()))
		expect(values.every((v) => v >= 0 && v < 1)).toBe(true)
	})

	test('differs between seeds', () => {
		expect(seededRandom('user-1')()).not.toBe(seededRandom('user-2')())
	})
})

describe('workoutHistory', () => {
	const sets = workoutHistory(PAST_DAYS, 'user-1')
	const byDay = new Map<string, typeof sets>()
	for (const set of sets) {
		const date = dateKey(set.createdAt, ZONE)
		byDay.set(date, [...(byDay.get(date) ?? []), set])
	}

	test('stays on the given days, never today', () => {
		const days = new Set(PAST_DAYS.map((d) => d.date))
		expect([...byDay.keys()].every((date) => days.has(date))).toBe(true)
		expect(byDay.has('2026-12-07')).toBe(false)
	})

	test('has rest days and busy days', () => {
		expect(byDay.size).toBeGreaterThan(40)
		expect(byDay.size).toBeLessThan(60)
		for (const daySets of byDay.values()) {
			expect(daySets.length).toBeGreaterThanOrEqual(3)
			expect(daySets.length).toBeLessThanOrEqual(8)
		}
	})

	test('a day gets the same sets whichever other days are filled', () => {
		const day = PAST_DAYS[10]
		const alone = workoutHistory([day], 'user-1')
		expect(alone).toEqual(byDay.get(day.date) ?? [])
	})

	test('reps are believable', () => {
		expect(sets.every((s) => s.reps >= 5 && s.reps <= 25)).toBe(true)
	})
})

describe('workoutGoalHistory', () => {
	test('climbs month by month from the oldest', () => {
		expect(workoutGoalHistory(['2026-09', '2026-10', '2026-11'])).toEqual([
			{ month: '2026-09', targetReps: 50 },
			{ month: '2026-10', targetReps: 60 },
			{ month: '2026-11', targetReps: 70 },
		])
	})
})

describe('workSessionHistory', () => {
	const sessions = workSessionHistory(PAST_DAYS, 'user-1')

	test('sessions end after they start and stay within their day', () => {
		for (const s of sessions) {
			expect(s.endedAt.getTime()).toBeGreaterThan(s.startedAt.getTime())
			expect(dateKey(s.endedAt, ZONE)).toBe(dateKey(s.startedAt, ZONE))
		}
	})

	test("a day's sessions don't overlap", () => {
		for (let i = 1; i < sessions.length; i++) {
			const sameDay =
				dateKey(sessions[i].startedAt, ZONE) ===
				dateKey(sessions[i - 1].startedAt, ZONE)
			if (sameDay)
				expect(sessions[i].startedAt.getTime()).toBeGreaterThan(
					sessions[i - 1].endedAt.getTime(),
				)
		}
	})
})
