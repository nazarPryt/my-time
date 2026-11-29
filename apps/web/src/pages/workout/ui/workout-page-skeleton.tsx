import { WorkoutSkeleton } from '@/features/workout'
import { WorkoutLayout } from './workout-layout'

export function WorkoutPageSkeleton() {
	return (
		<WorkoutLayout>
			<WorkoutSkeleton />
		</WorkoutLayout>
	)
}
