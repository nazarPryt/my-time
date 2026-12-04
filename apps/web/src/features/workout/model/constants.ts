import type { ExerciseType } from '@my-time/contracts'

/** The web app tracks push-ups only. */
export const EXERCISE_TYPE: ExerciseType = 'pushups'

/** The chart's goal line before the month's goal loads. */
export const DEFAULT_GOAL_REPS = 100

export const REST_TIMER_STORAGE_KEYS = {
	target: 'rest-timer-target',
	startedAt: 'rest-timer-started-at',
} as const
