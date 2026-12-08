import { createFileRoute } from '@tanstack/react-router'
import { DesktopPage, DesktopPageSkeleton } from '@/pages/desktop'

export const Route = createFileRoute('/dashboard/time-tracker_/desktop')({
	staticData: { pageSkeleton: DesktopPageSkeleton },
	component: DesktopPage,
})
