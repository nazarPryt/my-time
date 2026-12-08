import { Skeleton } from '@/shared/ui/skeleton'
import { DesktopLayout } from './desktop-layout'

export function DesktopPageSkeleton() {
	return (
		<DesktopLayout>
			<div className="rounded-xl border border-border bg-card p-6 space-y-4">
				<Skeleton className="h-5 w-56" />
				<Skeleton className="h-3.5 w-full" />
				<Skeleton className="h-3.5 w-3/4" />
				<Skeleton className="h-16 w-full" />
				<Skeleton className="h-9 w-64" />
				<Skeleton className="h-40 w-full" />
			</div>
		</DesktopLayout>
	)
}
