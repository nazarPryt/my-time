import {
	HeroCounter,
	QuickAddButtons,
	RestTimer,
	SetsLog,
	useRestTimer,
	useWorkout,
	WORKOUT_TEST_IDS,
	WorkoutSkeleton,
} from '@/features/workout'
import { WorkoutLayout } from './workout-layout'

export function WorkoutPage() {
	const { data, loading, submitting, addSet, deleteSet, resetDay, updateGoal } =
		useWorkout()

	const restTimer = useRestTimer()

	const handleAddSet = (reps: number) => {
		addSet(reps)
		restTimer.start()
	}

	if (loading || !data) {
		return (
			<WorkoutLayout testId={WORKOUT_TEST_IDS.page}>
				<WorkoutSkeleton />
			</WorkoutLayout>
		)
	}

	return (
		<WorkoutLayout testId={WORKOUT_TEST_IDS.page}>
			<HeroCounter
				total={data.total}
				goal={data.goal.targetReps}
				onGoalChange={updateGoal}
			/>
			<QuickAddButtons onAdd={handleAddSet} disabled={submitting} />
			<RestTimer
				active={restTimer.active}
				done={restTimer.done}
				elapsed={restTimer.elapsed}
				progress={restTimer.progress}
				targetSeconds={restTimer.targetSeconds}
				onTargetChange={restTimer.changeTarget}
			/>
			<SetsLog sets={data.sets} onDelete={deleteSet} onReset={resetDay} />
		</WorkoutLayout>
	)
}
