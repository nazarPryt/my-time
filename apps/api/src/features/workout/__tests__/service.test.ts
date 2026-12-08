import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { TZDate } from '@date-fns/tz'
import { db } from '@db'
import { workoutSets } from '@db/schema'
import { DEFAULT_TIME_ZONE, type ExerciseType } from '@my-time/contracts'
import { addMonths, format, subDays, subMonths, subYears } from 'date-fns'
import { cleanDatabase, runMigrations } from '@/test/setup'
import { workoutGoalsRepository } from '../repository'
import { workoutService } from '../service'
import { OTHER_USER, registerAndGetToken, VALID_USER } from './fixtures'

// The service falls back to this for months before the account's first goal —
// independently verifies the default in contracts.
const DEFAULT_GOAL_REPS = 100

/** The month `count` months before the current one, in the account's timezone. */
function monthsAgo(count: number) {
	const date = subMonths(new TZDate(new Date(), DEFAULT_TIME_ZONE), count)
	return {
		key: format(date, 'yyyy-MM'),
		year: date.getFullYear(),
		month: date.getMonth() + 1,
	}
}

const THIS_MONTH = monthsAgo(0)

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	await cleanDatabase()
})

// Seeds a workout_sets row directly via drizzle so tests can control
// createdAt — the service's addSet always defaults it to now().
async function seedSet(params: {
	userId: string
	exerciseType?: ExerciseType
	reps?: number
	createdAt?: Date
}) {
	const [set] = await db
		.insert(workoutSets)
		.values({
			userId: params.userId,
			exerciseType: params.exerciseType ?? 'pushups',
			reps: params.reps ?? 10,
			createdAt: params.createdAt ?? new Date(),
		})
		.returning()
	if (!set) throw new Error('seedSet failed')
	return set
}

describe('workoutService', () => {
	describe('getToday', () => {
		it('returns an empty total and the default goal when nothing exists yet', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const today = await workoutService.getToday(userId, 'pushups')

			expect(today.sets).toEqual([])
			expect(today.total).toBe(0)
			expect(today.goal).toEqual({
				exerciseType: 'pushups',
				month: THIS_MONTH.key,
				targetReps: DEFAULT_GOAL_REPS,
			})
		})

		it('aggregates the total reps across all of today’s sets', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutService.addSet(userId, 'pushups', 10)
			await workoutService.addSet(userId, 'pushups', 15)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.sets).toHaveLength(2)
			expect(today.total).toBe(25)
		})

		it('excludes sets from other days from the total', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await seedSet({ userId, reps: 50, createdAt: subDays(new Date(), 1) })
			await workoutService.addSet(userId, 'pushups', 10)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.sets).toHaveLength(1)
			expect(today.total).toBe(10)
		})

		it('uses the real goal targetReps once one has been set', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutService.updateGoal(userId, 'pushups', 200)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.goal).toEqual({
				exerciseType: 'pushups',
				month: THIS_MONTH.key,
				targetReps: 200,
			})
		})

		it("uses an earlier month's goal while this month has none", async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutGoalsRepository.upsertGoal(
				userId,
				'pushups',
				monthsAgo(2).key,
				70,
			)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.goal).toEqual({
				exerciseType: 'pushups',
				month: THIS_MONTH.key,
				targetReps: 70,
			})
		})

		it('is isolated per user', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const { userId: otherUserId } = await registerAndGetToken(OTHER_USER)
			await workoutService.addSet(otherUserId, 'pushups', 40)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.sets).toEqual([])
			expect(today.total).toBe(0)
		})
	})

	describe('addSet', () => {
		it('delegates to the repository and maps the response', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const set = await workoutService.addSet(userId, 'pushups', 30)

			expect(set.id).toBeTruthy()
			expect(set.exerciseType).toBe('pushups')
			expect(set.reps).toBe(30)
			expect(typeof set.createdAt).toBe('string')
		})
	})

	describe('deleteSet', () => {
		it('deletes a set owned by the user', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const set = await workoutService.addSet(userId, 'pushups', 10)

			await workoutService.deleteSet(userId, set.id)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.sets).toEqual([])
		})

		it('does not delete a set owned by a different user', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const { userId: otherUserId } = await registerAndGetToken(OTHER_USER)
			const set = await workoutService.addSet(userId, 'pushups', 10)

			await workoutService.deleteSet(otherUserId, set.id)

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.sets).toHaveLength(1)
		})
	})

	describe('resetToday', () => {
		it("clears only today's sets, leaving other days untouched", async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await seedSet({ userId, reps: 50, createdAt: subDays(new Date(), 1) })
			await workoutService.addSet(userId, 'pushups', 10)

			await workoutService.resetToday(userId, 'pushups')

			const today = await workoutService.getToday(userId, 'pushups')
			expect(today.sets).toEqual([])
			expect(today.total).toBe(0)
		})
	})

	describe('updateGoal', () => {
		it("sets the goal of the account's current month", async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const goal = await workoutService.updateGoal(userId, 'pushups', 60)
			expect(goal).toEqual({
				exerciseType: 'pushups',
				month: THIS_MONTH.key,
				targetReps: 60,
			})
		})

		it('upserts — a second call overwrites this month’s target', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutService.updateGoal(userId, 'pushups', 60)
			const goal = await workoutService.updateGoal(userId, 'pushups', 90)
			expect(goal).toEqual({
				exerciseType: 'pushups',
				month: THIS_MONTH.key,
				targetReps: 90,
			})
		})

		it('leaves past months with the goal they had', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const twoAgo = monthsAgo(2)
			const lastMonth = monthsAgo(1)
			await workoutGoalsRepository.upsertGoal(userId, 'pushups', twoAgo.key, 50)

			await workoutService.updateGoal(userId, 'pushups', 120)

			const progressOf = ({ year, month }: { year: number; month: number }) =>
				workoutService.getProgress(userId, 'pushups', year, month)
			expect((await progressOf(twoAgo)).goal.targetReps).toBe(50)
			// Last month had no goal of its own and still keeps the one before it.
			expect((await progressOf(lastMonth)).goal.targetReps).toBe(50)
			expect((await progressOf(THIS_MONTH)).goal.targetReps).toBe(120)
		})

		it('leaves months before the first goal on the default', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const lastMonth = monthsAgo(1)

			await workoutService.updateGoal(userId, 'pushups', 150)

			const progress = await workoutService.getProgress(
				userId,
				'pushups',
				lastMonth.year,
				lastMonth.month,
			)
			expect(progress.goal).toEqual({
				exerciseType: 'pushups',
				month: lastMonth.key,
				targetReps: DEFAULT_GOAL_REPS,
			})
		})
	})

	describe('getProgress', () => {
		it('fills every day of the month with a zero total when no sets exist', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const now = new Date()
			const progress = await workoutService.getProgress(
				userId,
				'pushups',
				now.getFullYear(),
				now.getMonth() + 1,
			)

			expect(progress.days.length).toBeGreaterThanOrEqual(28)
			for (const day of progress.days) {
				expect(day.total).toBe(0)
			}
			expect(progress.goal).toEqual({
				exerciseType: 'pushups',
				month: format(now, 'yyyy-MM'),
				targetReps: DEFAULT_GOAL_REPS,
			})
		})

		it('aggregates multiple sets on the same day into that day’s total', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			// The fifth of this month in the account's timezone.
			const now = new TZDate(new Date(), DEFAULT_TIME_ZONE)
			// A plain Date: a TZDate would reach Postgres with its offset dropped.
			const on5th = (hour: number) =>
				new Date(
					new TZDate(
						now.getFullYear(),
						now.getMonth(),
						5,
						hour,
						DEFAULT_TIME_ZONE,
					).getTime(),
				)

			await seedSet({ userId, reps: 10, createdAt: on5th(0) })
			await seedSet({ userId, reps: 15, createdAt: on5th(23) })

			const progress = await workoutService.getProgress(
				userId,
				'pushups',
				now.getFullYear(),
				now.getMonth() + 1,
			)

			const day5 = progress.days.find((d) => d.date.endsWith('-05'))
			expect(day5?.total).toBe(25)
		})

		it('buckets sets by the account timezone, not the server one', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			// 23:30 UTC on 31 March is 1 April in Rome.
			await seedSet({
				userId,
				reps: 7,
				createdAt: new Date('2026-03-31T23:30:00Z'),
			})

			const march = await workoutService.getProgress(userId, 'pushups', 2026, 3)
			const april = await workoutService.getProgress(userId, 'pushups', 2026, 4)

			expect(march.days.every((d) => d.total === 0)).toBe(true)
			expect(april.days.find((d) => d.date === '2026-04-01')?.total).toBe(7)
		})

		it('excludes sets from other months and other years', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			const now = new Date()

			await seedSet({ userId, reps: 99, createdAt: subMonths(now, 1) })
			await seedSet({ userId, reps: 99, createdAt: addMonths(now, 1) })
			await seedSet({ userId, reps: 99, createdAt: subYears(now, 1) })

			const progress = await workoutService.getProgress(
				userId,
				'pushups',
				now.getFullYear(),
				now.getMonth() + 1,
			)

			const total = progress.days.reduce((sum, d) => sum + d.total, 0)
			expect(total).toBe(0)
		})

		it('returns the correct number of days for the requested month', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			// February 2024 is a leap year — 29 days.
			const progress = await workoutService.getProgress(
				userId,
				'pushups',
				2024,
				2,
			)
			expect(progress.days).toHaveLength(29)
			expect(progress.days[0]?.date).toBe('2024-02-01')
			expect(progress.days[28]?.date).toBe('2024-02-29')
		})

		it('reflects the real goal once one has been set', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutService.updateGoal(userId, 'pushups', 150)

			const progress = await workoutService.getProgress(
				userId,
				'pushups',
				THIS_MONTH.year,
				THIS_MONTH.month,
			)
			expect(progress.goal).toEqual({
				exerciseType: 'pushups',
				month: THIS_MONTH.key,
				targetReps: 150,
			})
		})

		it('gives each month its own goal', async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutGoalsRepository.upsertGoal(userId, 'pushups', '2026-09', 50)
			await workoutGoalsRepository.upsertGoal(userId, 'pushups', '2026-10', 70)
			await workoutGoalsRepository.upsertGoal(userId, 'pushups', '2026-11', 100)

			const goals = await Promise.all(
				[8, 9, 10, 11].map(async (month) => {
					const progress = await workoutService.getProgress(
						userId,
						'pushups',
						2026,
						month,
					)
					return progress.goal
				}),
			)
			expect(goals.map((g) => [g.month, g.targetReps])).toEqual([
				['2026-08', DEFAULT_GOAL_REPS],
				['2026-09', 50],
				['2026-10', 70],
				['2026-11', 100],
			])
		})

		it("carries a month's goal into the months after it", async () => {
			const { userId } = await registerAndGetToken(VALID_USER)
			await workoutGoalsRepository.upsertGoal(userId, 'pushups', '2026-10', 70)

			const january = await workoutService.getProgress(
				userId,
				'pushups',
				2027,
				1,
			)
			expect(january.goal).toEqual({
				exerciseType: 'pushups',
				month: '2027-01',
				targetReps: 70,
			})
		})
	})
})
