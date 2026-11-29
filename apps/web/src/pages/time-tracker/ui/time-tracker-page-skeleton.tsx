import { TimeTrackerSkeleton } from '@/features/time-tracker'
import { Skeleton } from '@/shared/ui/skeleton'
import { TimeTrackerLayout } from './time-tracker-layout'

export function TimeTrackerPageSkeleton() {
	return (
		<div className="space-y-6">
			<TimeTrackerLayout badge={<Skeleton className="h-6 w-40 rounded-full" />}>
				<TimeTrackerSkeleton />
			</TimeTrackerLayout>
		</div>
	)
}
