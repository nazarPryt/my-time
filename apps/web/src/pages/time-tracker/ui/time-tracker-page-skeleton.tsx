import { TimeTrackerPageSkeleton as WidgetSkeleton } from '@/features/time-tracker'

/** Mirrors `TimeTrackerPage` while the session loads. */
export function TimeTrackerPageSkeleton() {
	return (
		<div className="space-y-6">
			<WidgetSkeleton />
		</div>
	)
}
