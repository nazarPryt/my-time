import { Skeleton } from '@/shared/ui/skeleton'
import { TimeTrackerLayout } from './time-tracker-layout'
import { TimeTrackerSkeleton } from './time-tracker-skeleton'

/** The widget as it looks while loading, for screens that can't run its queries yet. */
export function TimeTrackerPageSkeleton() {
	return (
		<TimeTrackerLayout badge={<Skeleton className="h-6 w-40 rounded-full" />}>
			<TimeTrackerSkeleton />
		</TimeTrackerLayout>
	)
}
