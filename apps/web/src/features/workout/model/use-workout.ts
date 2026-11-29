import { useQuery } from '@tanstack/react-query'
import { workoutQueries } from '../api/queries'
import { EXERCISE_TYPE } from './constants'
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

	const submitting = addSet.isPending || deleteSet.isPending

	return {
		data: today.data,
		loading: today.isPending,
		submitting,
		addSet: (reps: number) => {
			if (!today.data || submitting) return
			addSet.mutate({
				exerciseType: EXERCISE_TYPE,
				reps,
				tempId: crypto.randomUUID(),
			})
		},
		deleteSet: (id: string) => {
			if (!today.data || submitting) return
			deleteSet.mutate(id)
		},
		resetDay: () => clearSets.mutate(EXERCISE_TYPE),
		updateGoal: (targetReps: number) =>
			updateGoal.mutate({ exerciseType: EXERCISE_TYPE, targetReps }),
	}
}
