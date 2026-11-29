import { WorkoutSkeleton } from '@/features/workout'
import { WorkoutLayout } from './workout-layout'

/** Mirrors `WorkoutPage` while the day loads. */
export function WorkoutPageSkeleton() {
	return (
		<WorkoutLayout>
			<WorkoutSkeleton />
		</WorkoutLayout>
	)
}
