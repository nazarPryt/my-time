import type { ExerciseType } from '@my-time/contracts'

/** Every workout query key starts with `'workout'`. */
export const workoutKeys = {
	today: (exerciseType: ExerciseType) =>
		['workout', 'today', exerciseType] as const,
	/** Every month of the chart, for invalidating them together. */
	allProgress: ['workout', 'progress'] as const,
	progress: (exerciseType: ExerciseType, year: number, month: number) =>
		['workout', 'progress', exerciseType, year, month] as const,
}
