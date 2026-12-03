import { SkeletonStatus } from '@/shared/ui/skeleton'
import type { HomeBank } from '../../model/use-home-bank'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'
import { MonthSkeleton } from '../../ui/month-skeleton'
import { MonthSummary } from './month-summary'

export function MonthSection({ bank }: { bank: HomeBank }) {
	if (bank.monthLoading) {
		return (
			<SkeletonStatus
				label="Loading the month…"
				data-testid={T.monthLoading}
				className="space-y-4 sm:space-y-6"
			>
				<MonthSkeleton />
			</SkeletonStatus>
		)
	}

	return (
		<MonthSummary
			month={bank.month}
			summary={bank.summary}
			loading={bank.monthDimmed}
			onMonthChange={bank.showMonth}
		/>
	)
}
