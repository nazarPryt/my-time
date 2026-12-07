import {
	DEFAULT_WORKOUT_GOAL_REPS,
	type ExerciseType,
	ExerciseTypeSchema,
	type GoalResponse,
	type Month,
	type SetResponse,
} from '@my-time/contracts'
import type { WorkoutGoalRecord, WorkoutSetRecord } from '../types'

export function toSetResponse(set: WorkoutSetRecord): SetResponse {
	return {
		id: set.id,
		exerciseType: ExerciseTypeSchema.parse(set.exerciseType),
		reps: set.reps,
		createdAt: set.createdAt.toISOString(),
	}
}

/** `month`'s goal from the row in force for it, or the default when none is. */
export function toGoalResponse(
	goal: WorkoutGoalRecord | null,
	exerciseType: ExerciseType,
	month: Month,
): GoalResponse {
	return {
		exerciseType: ExerciseTypeSchema.parse(goal?.exerciseType ?? exerciseType),
		month,
		targetReps: goal?.targetReps ?? DEFAULT_WORKOUT_GOAL_REPS,
	}
}
