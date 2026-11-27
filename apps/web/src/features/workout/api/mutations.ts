import type { ExerciseType } from '@my-time/contracts'
import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

export const workoutMutations = {
	addSet: apiMutationOptions(
		(set: { exerciseType: ExerciseType; reps: number; tempId: string }) =>
			api.workout.sets.post({ exerciseType: set.exerciseType, reps: set.reps }),
	),
	deleteSet: apiMutationOptions((id: string) =>
		api.workout.sets({ id }).delete(),
	),
	clearSets: apiMutationOptions((exerciseType: ExerciseType) =>
		api.workout.sets.delete({}, { query: { exerciseType } }),
	),
	updateGoal: apiMutationOptions(
		(goal: { exerciseType: ExerciseType; targetReps: number }) =>
			api.workout.goal.put(goal),
	),
}
