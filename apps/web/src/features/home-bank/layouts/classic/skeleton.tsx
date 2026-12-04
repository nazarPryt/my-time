import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { MonthSkeleton } from './month-skeleton'

const ACCOUNT_CARDS = ['w-24', 'w-16'] as const

/** Classic while loading: account cards, the month card and the list. */
export function LayoutSkeleton() {
	return (
		<div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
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
		</div>
	)
}
