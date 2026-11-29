import { createFileRoute } from '@tanstack/react-router'
import {
	DashboardHomePage,
	DashboardHomeSkeleton,
} from '@/pages/dashboard-home'

export const Route = createFileRoute('/dashboard/')({
	staticData: { pageSkeleton: DashboardHomeSkeleton },
	component: DashboardHomePage,
})
