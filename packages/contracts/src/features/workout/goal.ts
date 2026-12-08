import { z } from 'zod'
import { MonthSchema } from '../../shared'
import { DEFAULT_EXERCISE_TYPE, ExerciseTypeSchema } from './exercise-type'

/** The goal of every month before the account sets its first one. */
export const DEFAULT_WORKOUT_GOAL_REPS = 100

/**
 * Sets the daily goal of the account's current month. Past months keep their
 * own goal; later months start with this one until they get their own.
 */
export const UpdateGoalRequestSchema = z.object({
	exerciseType: ExerciseTypeSchema.default(DEFAULT_EXERCISE_TYPE),
	targetReps: z.number().int().positive(),
})
export type UpdateGoalRequest = z.infer<typeof UpdateGoalRequestSchema>

/** The daily goal in force for every day of `month`. */
export const GoalResponseSchema = z.object({
	exerciseType: ExerciseTypeSchema,
	month: MonthSchema,
	targetReps: z.number(),
})
export type GoalResponse = z.infer<typeof GoalResponseSchema>
