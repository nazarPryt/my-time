import { getRouteApi } from '@tanstack/react-router'
import { filterByFeatureFlags } from '@/features/feature-flags'
import { NAV_ITEMS } from './nav-items'
import { SidebarNavLink } from './sidebar-nav-link'

const dashboardRoute = getRouteApi('/dashboard')

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
	const { featureFlags } = dashboardRoute.useRouteContext()

	const items = filterByFeatureFlags(NAV_ITEMS, featureFlags)

	return (
		<nav className="flex-1 p-3 pt-4 space-y-1 md:p-2 md:pt-3 md:space-y-0.5 overflow-y-auto">
			{items.map((item) => (
				<SidebarNavLink key={item.to} item={item} onNavigate={onNavigate} />
			))}
		</nav>
	)
}
