import { createFileRoute } from '@tanstack/react-router'
import {
	DashboardHomePage,
	DashboardHomePageSkeleton,
} from '@/pages/dashboard-home'

export const Route = createFileRoute('/dashboard/')({
	staticData: { pageSkeleton: DashboardHomePageSkeleton },
	component: DashboardHomePage,
})
