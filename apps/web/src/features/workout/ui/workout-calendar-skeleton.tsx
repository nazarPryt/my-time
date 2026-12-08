import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { WORKOUT_TEST_IDS } from '../test-ids'

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const
const DAYS = Array.from({ length: 35 }, (_, day) => day)

/** The calendar's shape while the month loads: weekday names and five weeks. */
export function WorkoutCalendarSkeleton() {
	return (
		<SkeletonStatus
			label="Loading push-ups…"
			data-testid={WORKOUT_TEST_IDS.chartLoading}
			className="grid grid-cols-7 gap-1"
		>
			{WEEKDAYS.map((weekday) => (
				<Skeleton key={weekday} className="mx-auto mb-1 h-2.5 w-6" />
			))}
			{DAYS.map((day) => (
				<Skeleton key={day} className="h-11 sm:h-12" />
			))}
		</SkeletonStatus>
	)
}
