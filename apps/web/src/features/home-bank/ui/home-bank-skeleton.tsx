import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { MonthSkeleton } from './month-skeleton'

const ACCOUNT_CARDS = ['w-24', 'w-16'] as const

/** Mirrors the loaded page: account cards, the month summary, the transaction list. */
export function HomeBankSkeleton() {
	return (
		<SkeletonStatus
			label="Loading Home Bank…"
			data-testid={HOME_BANK_TEST_IDS.loading}
			className="space-y-4 sm:space-y-6"
		>
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{ACCOUNT_CARDS.map((width) => (
					<Card key={width} size="sm">
						<CardHeader className="space-y-2">
							<Skeleton className={`h-4 ${width}`} />
							<Skeleton className="h-3 w-10" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-8 w-32" />
						</CardContent>
					</Card>
				))}
				<Skeleton className="hidden lg:block min-h-24 rounded-xl" />
			</div>

			<MonthSkeleton />
		</SkeletonStatus>
	)
}
