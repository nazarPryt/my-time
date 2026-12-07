import { useQuery } from '@tanstack/react-query'
import { workoutQueries } from '../api/queries'
import { newestReps } from '../lib/newest-reps'
import { EXERCISE_TYPE } from './constants'
import { useRestTimerStore } from './rest-timer-store'
import {
	useAddSet,
	useClearSets,
	useDeleteSet,
	useUpdateGoal,
} from './use-workout-mutations'

/** Today's sets and goal, and the changes the workout page makes. */
export function useWorkout() {
	const today = useQuery(workoutQueries.today(EXERCISE_TYPE))
	const addSet = useAddSet()
	const deleteSet = useDeleteSet()
	const clearSets = useClearSets()
	const updateGoal = useUpdateGoal()
	const startRest = useRestTimerStore((s) => s.start)
	const stopRest = useRestTimerStore((s) => s.stop)

	const submitting = addSet.isPending || deleteSet.isPending

	return {
		data: today.data,
		loading: today.isPending,
		/** Today's newest set's reps, where "Any number" starts. */
		lastReps: newestReps(today.data?.sets ?? []),
		submitting,
		addSet: (reps: number) => {
			if (!today.data || submitting) return
			const restStartedAt = startRest()
			addSet.mutate(
				{ exerciseType: EXERCISE_TYPE, reps, tempId: crypto.randomUUID() },
				{ onError: () => stopRest(restStartedAt) },
			)
		},
		deleteSet: (id: string) => {
			if (!today.data || submitting) return
			const lastSet = today.data.sets.length === 1
			deleteSet.mutate(id, {
				onSuccess: () => {
					if (lastSet) stopRest()
				},
			})
		},
		resetDay: () =>
			clearSets.mutate(EXERCISE_TYPE, { onSuccess: () => stopRest() }),
		updateGoal: (targetReps: number) =>
			updateGoal.mutate({ exerciseType: EXERCISE_TYPE, targetReps }),
	}
}
