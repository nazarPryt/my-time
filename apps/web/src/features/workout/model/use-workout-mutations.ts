import type {
	ProgressResponse,
	SetResponse,
	TodayResponse,
} from '@my-time/contracts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { workoutKeys } from '../api/keys'
import { workoutMutations } from '../api/mutations'
import { EXERCISE_TYPE } from './constants'

const todayKey = workoutKeys.today(EXERCISE_TYPE)

/** Edits today's sets in the cache; functional, so concurrent changes don't undo each other. */
function useEditToday() {
	const queryClient = useQueryClient()

	return {
		queryClient,
		/** Waits out a reload that would bring the old sets back. */
		hold: () => queryClient.cancelQueries({ queryKey: todayKey }),
		edit: (change: (today: TodayResponse) => TodayResponse) =>
			queryClient.setQueryData<TodayResponse>(todayKey, (today) =>
				today ? change(today) : today,
			),
		/** The chart's months include today, so they reload next time they show. */
		staleChart: () =>
			queryClient.invalidateQueries({ queryKey: workoutKeys.allProgress }),
	}
}

/** Shows the set at once under a temporary id, then swaps in the saved one. */
export function useAddSet() {
	const { hold, edit, staleChart } = useEditToday()

	return useMutation({
		...workoutMutations.addSet,
		onMutate: async ({ exerciseType, reps, tempId }) => {
			await hold()
			const optimistic: SetResponse = {
				id: tempId,
				exerciseType,
				reps,
				createdAt: new Date().toISOString(),
			}
			edit((today) => ({
				...today,
				sets: [...today.sets, optimistic],
				total: today.total + reps,
			}))
		},
		onError: (_error, { reps, tempId }) =>
			edit((today) => ({
				...today,
				sets: today.sets.filter((set) => set.id !== tempId),
				total: today.total - reps,
			})),
		onSuccess: (created, { tempId }) => {
			edit((today) => ({
				...today,
				sets: today.sets.map((set) => (set.id === tempId ? created : set)),
			}))
			void staleChart()
		},
	})
}

/** Removes the set at once; a failure puts it back. */
export function useDeleteSet() {
	const { hold, edit, staleChart } = useEditToday()

	return useMutation({
		...workoutMutations.deleteSet,
		onMutate: async (id) => {
			await hold()
			let removed: SetResponse | undefined
			edit((today) => {
				removed = today.sets.find((set) => set.id === id)
				return {
					...today,
					sets: today.sets.filter((set) => set.id !== id),
					total: today.total - (removed?.reps ?? 0),
				}
			})
			return { removed }
		},
		onError: (_error, _id, context) => {
			const removed = context?.removed
			if (!removed) return
			edit((today) => ({
				...today,
				sets: [...today.sets, removed],
				total: today.total + removed.reps,
			}))
		},
		onSuccess: () => void staleChart(),
	})
}

/** Clears the day, then reloads it whether or not that worked. */
export function useClearSets() {
	const { queryClient, staleChart } = useEditToday()

	return useMutation({
		...workoutMutations.clearSets,
		onSettled: () => {
			void staleChart()
			return queryClient.invalidateQueries({ queryKey: todayKey })
		},
	})
}

/**
 * Shows the new goal at once; a failure brings the saved one back. The goal
 * is the current month's only, so the chart's other months keep theirs.
 */
export function useUpdateGoal() {
	const { queryClient, hold, edit } = useEditToday()

	return useMutation({
		...workoutMutations.updateGoal,
		onMutate: async ({ targetReps }) => {
			await hold()
			let previous: number | undefined
			edit((today) => {
				previous = today.goal.targetReps
				return { ...today, goal: { ...today.goal, targetReps } }
			})
			return { previous }
		},
		onError: (_error, _goal, context) => {
			const previous = context?.previous
			if (previous === undefined) return
			edit((today) => ({
				...today,
				goal: { ...today.goal, targetReps: previous },
			}))
		},
		onSuccess: (goal) => {
			const [year, month] = goal.month.split('-').map(Number)
			queryClient.setQueryData<ProgressResponse>(
				workoutKeys.progress(goal.exerciseType, year, month),
				(progress) => (progress ? { ...progress, goal } : progress),
			)
		},
	})
}
