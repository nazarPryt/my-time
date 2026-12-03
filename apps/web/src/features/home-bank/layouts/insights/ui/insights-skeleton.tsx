import { Card } from '@/shared/ui/card'
import { Skeleton, SkeletonStatus } from '@/shared/ui/skeleton'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

const KPIS = ['spent', 'income', 'per-day', 'biggest'] as const
const ROWS = ['w-2/5', 'w-1/3', 'w-1/2', 'w-1/4'] as const

/** Stands in for the hero, the panels and the list while a month with nothing to dim loads. */
export function InsightsSkeleton() {
	return (
		<SkeletonStatus
			label="Loading the month…"
			data-testid={I.monthLoading}
			className="grid gap-3.5 @4xl:col-span-2 sm:gap-5"
		>
			<Card className="grid gap-4 rounded-2xl p-4 sm:p-6 @4xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
				<div className="space-y-4">
					<Skeleton className="h-10 w-56 rounded-[10px]" />
					<Skeleton className="h-3 w-32" />
					<Skeleton className="h-12 w-64" />
					<Skeleton className="h-2.5 w-full rounded-full" />
				</div>
				<div className="grid grid-cols-2 gap-2.5">
					{KPIS.map((kpi) => (
						<Skeleton key={kpi} className="h-20 rounded-xl" />
					))}
				</div>
			</Card>
			<Card className="gap-0 rounded-2xl py-0">
				<ul aria-hidden className="divide-y divide-border">
					{ROWS.map((width) => (
						<li key={width} className="flex items-center gap-3 px-4 py-3">
							<Skeleton className="size-8 shrink-0 rounded-full" />
							<div className="min-w-0 flex-1 space-y-2">
								<Skeleton className={`h-3.5 ${width}`} />
								<Skeleton className="h-3 w-32" />
							</div>
							<Skeleton className="h-4 w-16 shrink-0" />
						</li>
					))}
				</ul>
			</Card>
		</SkeletonStatus>
	)
}
