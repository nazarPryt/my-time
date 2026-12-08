import { createFileRoute, Outlet } from '@tanstack/react-router'
import { loadDashboardSession } from '@/app/lib/load-dashboard-session'
import { queryClient } from '@/app/lib/query-client'
import { DashboardPending } from '@/app/ui/dashboard-pending'
import { DashboardShell } from '@/app/ui/dashboard-shell'
import { resetRestTimer } from '@/features/workout'
import { setErrorReportingUser } from '@/shared/lib/error-reporting'
import { NotFoundScreen } from '@/shared/ui/not-found-screen'

export const Route = createFileRoute('/dashboard')({
	beforeLoad: ({ location }) => loadDashboardSession(location),
	// Sign-out and an expired session both leave here, so the next user starts with an empty cache.
	onLeave: () => {
		queryClient.clear()
		resetRestTimer()
		setErrorReportingUser(null)
	},
	component: DashboardLayout,
	pendingComponent: DashboardPending,
	// Skeleton right away on a cold load, and never held longer than the check takes.
	pendingMs: 0,
	pendingMinMs: 0,
	notFoundComponent: () => <NotFoundScreen />,
})

function DashboardLayout() {
	return (
		<DashboardShell>
			<Outlet />
		</DashboardShell>
	)
}
