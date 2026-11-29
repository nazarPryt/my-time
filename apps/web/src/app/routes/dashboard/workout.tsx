import { createFileRoute } from '@tanstack/react-router'
import { WorkoutPage, WorkoutPageSkeleton } from '@/pages/workout'

export const Route = createFileRoute('/dashboard/workout')({
	staticData: { pageSkeleton: WorkoutPageSkeleton },
	component: WorkoutPage,
})
