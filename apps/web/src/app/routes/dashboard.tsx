import { DesktopPairingIdSchema } from '@my-time/contracts'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { DashboardPending } from '@/app/ui/dashboard-pending'
import { DashboardShell } from '@/app/ui/dashboard-shell'
import { fetchMe } from '@/features/auth/shared/api'
import { fetchFeatureFlags } from '@/features/feature-flags'
import { tokenStorage } from '@/shared/lib/token-storage'
import { NotFoundScreen } from '@/shared/ui/not-found-screen'

export const Route = createFileRoute('/dashboard')({
	beforeLoad: async ({ location }) => {
		// Runs on every dashboard navigation, so a flag flipped in Unleash
		// shows up on the next navigation or refresh.
		const [{ error }, featureFlags] = await Promise.all([
			fetchMe(),
			fetchFeatureFlags(),
		])
		if (error) {
			tokenStorage.clear()
			const desktopRequest =
				location.pathname === '/dashboard/time-tracker'
					? DesktopPairingIdSchema.safeParse(
							new URLSearchParams(location.searchStr).get('desktopRequest'),
						).data
					: undefined
			throw redirect({ to: '/auth/login', search: { desktopRequest } })
		}
		return { featureFlags }
	},
	component: DashboardLayout,
	pendingComponent: DashboardPending,
	// Show the shell skeleton quickly on a cold load instead of a blank page.
	pendingMs: 200,
	pendingMinMs: 300,
	notFoundComponent: () => <NotFoundScreen />,
})

function DashboardLayout() {
	return (
		<DashboardShell>
			<Outlet />
		</DashboardShell>
	)
}
