import type { ExerciseType } from '@my-time/contracts'
import { api } from '@/shared/lib/api'
import { apiQueryOptions } from '@/shared/lib/query'
import { workoutKeys } from './keys'

export const workoutQueries = {
	today: (exerciseType: ExerciseType) =>
		apiQueryOptions({
			queryKey: workoutKeys.today(exerciseType),
			request: () => api.workout.today.get({ query: { exerciseType } }),
		}),
	progress: (exerciseType: ExerciseType, year: number, month: number) =>
		apiQueryOptions({
			queryKey: workoutKeys.progress(exerciseType, year, month),
			request: () =>
				api.workout.progress.get({ query: { exerciseType, year, month } }),
		}),
}
