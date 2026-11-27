import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const ACCOUNT_CARDS = ['w-24', 'w-16'] as const
const TOTALS = ['income', 'expenses', 'net'] as const
const ROWS = ['w-2/5', 'w-1/3', 'w-1/2', 'w-1/4'] as const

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

			<Card size="sm">
				<CardHeader className="flex items-center justify-between">
					<Skeleton className="size-8 rounded-md" />
					<Skeleton className="h-4 w-28" />
					<Skeleton className="size-8 rounded-md" />
				</CardHeader>
				<CardContent className="grid grid-cols-3 gap-2">
					{TOTALS.map((total) => (
						<div key={total} className="flex flex-col items-center gap-2">
							<Skeleton className="h-3 w-12" />
							<Skeleton className="h-5 w-20" />
						</div>
					))}
				</CardContent>
			</Card>

			<div className="rounded-xl border border-border bg-card overflow-hidden">
				<div className="px-4 py-3.5 border-b border-border">
					<Skeleton className="h-2.5 w-24" />
				</div>
				<ul aria-hidden="true" className="divide-y divide-border">
					{ROWS.map((width) => (
						<li key={width} className="flex items-center gap-3 px-4 py-3">
							<Skeleton className="size-8 rounded-full shrink-0" />
							<div className="flex-1 min-w-0 space-y-2">
								<Skeleton className={`h-3.5 ${width}`} />
								<Skeleton className="h-3 w-32" />
							</div>
							<Skeleton className="h-4 w-16 shrink-0" />
						</li>
					))}
				</ul>
			</div>
		</SkeletonStatus>
	)
}
