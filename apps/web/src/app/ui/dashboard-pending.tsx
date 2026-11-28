import { useRouterState } from '@tanstack/react-router'
import { DashboardHomeSkeleton } from '@/pages/dashboard-home'
import { Logo } from '@/shared/ui/logo'
import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { NAV_ITEMS } from './dashboard-shell/nav-items'

// Flags are unknown while pending, so only the always-visible items get a row.
const NAV_ROWS = NAV_ITEMS.filter((item) => !item.flag)

/**
 * Shown by the dashboard route on a cold load while it verifies the session
 * (`/auth/me`) and loads the feature flags. Mirrors `DashboardShell` so the real layout
 * replaces it without a jump.
 */
export function DashboardPending() {
	const pathname = useRouterState({ select: (s) => s.location.pathname })
	const isHome = pathname === '/dashboard' || pathname === '/dashboard/'

	return (
		<SkeletonStatus
			label="Loading dashboard…"
			className="flex flex-col md:flex-row h-screen bg-background overflow-hidden"
		>
			<header className="flex md:hidden items-center gap-2 h-14 px-3 border-b border-sidebar-border bg-sidebar shrink-0">
				<div className="size-11 flex items-center justify-center">
					<Skeleton className="size-6" />
				</div>
				<Logo className="text-[17px] text-sidebar-foreground" />
			</header>

			<aside className="hidden md:flex w-55 shrink-0 flex-col bg-sidebar border-r border-sidebar-border">
				<div className="h-14 flex items-center justify-between gap-2 px-5 border-b border-sidebar-border shrink-0">
					<Logo className="text-[17px] text-sidebar-foreground" />
					<Skeleton className="h-4.5 w-11 rounded-full" />
				</div>
				<div className="flex-1 p-2 pt-3 space-y-0.5">
					{NAV_ROWS.map((item) => (
						<div key={item.to} className="flex items-center gap-2.5 h-9 px-3">
							<Skeleton className="size-[15px] rounded-sm" />
							<Skeleton
								className="h-3.5"
								style={{ width: `${item.label.length * 0.5}rem` }}
							/>
						</div>
					))}
				</div>
				<div className="shrink-0 p-3 border-t border-sidebar-border">
					<Skeleton className="h-9 w-full" />
				</div>
			</aside>

			<main className="flex-1 min-w-0 overflow-hidden">
				{isHome ? <DashboardHomeSkeleton /> : <PageSkeleton />}
			</main>
		</SkeletonStatus>
	)
}

// Generic page body for dashboard pages without a skeleton of their own here.
function PageSkeleton() {
	return (
		<div className="h-full flex flex-col">
			<div className="h-14 flex items-center gap-3 px-4 sm:px-8 border-b border-border shrink-0">
				<Skeleton className="h-4 w-24" />
				<Skeleton className="h-3 w-28" />
			</div>
			<div className="flex-1 p-4 sm:p-8">
				<div className="max-w-lg mx-auto space-y-4">
					<Skeleton className="h-48 w-full rounded-xl" />
					<div className="grid grid-cols-3 gap-3">
						<Skeleton className="h-18 rounded-xl" />
						<Skeleton className="h-18 rounded-xl" />
						<Skeleton className="h-18 rounded-xl" />
					</div>
					<Skeleton className="h-32 w-full rounded-xl" />
				</div>
			</div>
		</div>
	)
}
