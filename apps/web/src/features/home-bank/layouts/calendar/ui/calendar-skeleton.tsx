import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

const CELLS = Array.from({ length: 35 }, (_, i) => `cell-${i}`)

/** The grid's shape while a month with nothing to dim loads. */
export function CalendarSkeleton() {
	return (
		<SkeletonStatus label="Loading the month…" data-testid={C.monthLoading}>
			<div className="grid grid-cols-7 gap-[3px] pt-6 @2xl/cal:gap-1 @2xl/cal:pr-[88px]">
				{CELLS.map((cell) => (
					<Skeleton
						key={cell}
						className="h-[54px] rounded-lg @2xl/cal:h-[92px] @2xl/cal:rounded-[10px]"
					/>
				))}
			</div>
		</SkeletonStatus>
	)
}
