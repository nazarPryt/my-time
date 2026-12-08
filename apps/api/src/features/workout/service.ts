import type {
	ExerciseType,
	GoalResponse,
	Month,
	ProgressResponse,
	SetResponse,
	TodayResponse,
} from '@my-time/contracts'
import {
	dayFor,
	getUserTimeZone,
	monthKey,
	monthRange,
} from '@shared/time-zone'
import { buildMonthDays, sumRepsByDay } from './lib/progress'
import { toGoalResponse, toSetResponse } from './lib/responses'
import { workoutGoalsRepository, workoutSetsRepository } from './repository'

/** Today's [start, end) and month in the account's timezone. */
async function accountToday(userId: string) {
	const timeZone = await getUserTimeZone(userId)
	const now = new Date()
	return { ...dayFor(timeZone, now), month: monthKey(now, timeZone) }
}

/** "2026-09" for September 2026. */
function monthOf(year: number, month: number): Month {
	return `${year}-${String(month).padStart(2, '0')}`
}

export const workoutService = {
	getToday: async (
		userId: string,
		exerciseType: ExerciseType,
	): Promise<TodayResponse> => {
		const { start, end, month } = await accountToday(userId)
		const [sets, goal] = await Promise.all([
			workoutSetsRepository.getTodaySets(userId, exerciseType, start, end),
			workoutGoalsRepository.getGoalForMonth(userId, exerciseType, month),
		])
		const total = sets.reduce((sum, s) => sum + s.reps, 0)
		return {
			sets: sets.map(toSetResponse),
			goal: toGoalResponse(goal, exerciseType, month),
			total,
		}
	},

	addSet: async (
		userId: string,
		exerciseType: ExerciseType,
		reps: number,
	): Promise<SetResponse> => {
		const set = await workoutSetsRepository.addSet(userId, exerciseType, reps)
		return toSetResponse(set)
	},

	deleteSet: async (userId: string, setId: string): Promise<void> => {
		await workoutSetsRepository.deleteSet(userId, setId)
	},

	resetToday: async (
		userId: string,
		exerciseType: ExerciseType,
	): Promise<void> => {
		const { start, end } = await accountToday(userId)
		await workoutSetsRepository.resetTodaySets(userId, exerciseType, start, end)
	},

	/**
	 * Sets the goal of the account's current month only: past months keep
	 * theirs, and later months start from it until they get their own.
	 */
	updateGoal: async (
		userId: string,
		exerciseType: ExerciseType,
		targetReps: number,
	): Promise<GoalResponse> => {
		const { month } = await accountToday(userId)
		const goal = await workoutGoalsRepository.upsertGoal(
			userId,
			exerciseType,
			month,
			targetReps,
		)
		return toGoalResponse(goal, exerciseType, month)
	},

	getProgress: async (
		userId: string,
		exerciseType: ExerciseType,
		year: number,
		month: number,
	): Promise<ProgressResponse> => {
		const timeZone = await getUserTimeZone(userId)
		const { start, end } = monthRange(timeZone, year, month)
		const goalMonth = monthOf(year, month)

		const [sets, goal] = await Promise.all([
			workoutSetsRepository.getMonthSets(userId, exerciseType, start, end),
			workoutGoalsRepository.getGoalForMonth(userId, exerciseType, goalMonth),
		])

		const totals = sumRepsByDay(sets, timeZone)
		const days = buildMonthDays(year, month, totals)

		return {
			days,
			goal: toGoalResponse(goal, exerciseType, goalMonth),
		}
	},
}
