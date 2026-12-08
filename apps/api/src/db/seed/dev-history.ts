import type { CalendarDay } from '@shared/time-zone'
import { addMinutes } from 'date-fns'

// Made-up but believable history for the development database
// (`bun --filter api db:seed`). Pure: the script decides which days to fill.

/**
 * A repeatable random number in [0, 1). The generators seed it per account and
 * date, so a day gets the same history whichever other days are filled.
 */
export function seededRandom(seed: string): () => number {
	let state = 0
	for (const char of seed)
		state = (Math.imul(state, 31) + char.charCodeAt(0)) | 0
	return () => {
		state = (state + 0x6d2b79f5) | 0
		let t = Math.imul(state ^ (state >>> 15), 1 | state)
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296
	}
}

function pick<T>(random: () => number, items: readonly T[]): T {
	return items[Math.floor(random() * items.length)]
}

function between(random: () => number, min: number, max: number): number {
	return min + Math.floor(random() * (max - min + 1))
}

function isWeekend(day: CalendarDay): boolean {
	const weekday = new Date(`${day.date}T12:00:00Z`).getUTCDay()
	return weekday === 0 || weekday === 6
}

export interface SeedSet {
	reps: number
	createdAt: Date
}

const REPS = [5, 8, 10, 10, 12, 15, 15, 15, 20, 20, 25] as const

/**
 * Push-up sets for each day: about one rest day a week, otherwise 3–8 sets a
 * few minutes apart, in the morning or the evening of the account's day.
 */
export function workoutHistory(
	days: readonly CalendarDay[],
	seed: string,
): SeedSet[] {
	return days.flatMap((day) => {
		const random = seededRandom(`${seed}:${day.date}`)
		if (random() < 0.15) return []
		const sets = between(random, 3, 8)
		const startHour =
			random() < 0.6 ? between(random, 7, 9) : between(random, 18, 21)
		let at = addMinutes(day.start, startHour * 60 + between(random, 0, 50))
		return Array.from({ length: sets }, () => {
			const set = { reps: pick(random, REPS), createdAt: at }
			at = addMinutes(at, between(random, 2, 5))
			return set
		})
	})
}

export interface SeedGoal {
	/** "2026-09" */
	month: string
	targetReps: number
}

/**
 * A push-up goal for each month, oldest first, climbing by 10 from 50, so the
 * calendar shows months with different goals.
 */
export function workoutGoalHistory(months: readonly string[]): SeedGoal[] {
	return months.map((month, i) => ({ month, targetReps: 50 + i * 10 }))
}

export interface SeedSession {
	startedAt: Date
	endedAt: Date
}

/**
 * Finished work sessions for each day: most weekdays have 2–5 sessions of
 * 25–110 minutes from about 9:00 with breaks between; weekends mostly none.
 */
export function workSessionHistory(
	days: readonly CalendarDay[],
	seed: string,
): SeedSession[] {
	return days.flatMap((day) => {
		const random = seededRandom(`${seed}:${day.date}`)
		const workChance = isWeekend(day) ? 0.2 : 0.9
		if (random() >= workChance) return []
		let at = addMinutes(day.start, 9 * 60 + between(random, -30, 45))
		return Array.from({ length: between(random, 2, 5) }, () => {
			const startedAt = at
			const endedAt = addMinutes(startedAt, between(random, 25, 110))
			at = addMinutes(endedAt, between(random, 10, 60))
			return { startedAt, endedAt }
		})
	})
}
