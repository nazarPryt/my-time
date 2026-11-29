import { ChartSkeleton } from '@/shared/ui/chart-skeleton'
import { Skeleton } from '@/shared/ui/skeleton'
import { DashboardHomeLayout } from './dashboard-home-layout'

const STAT_CARDS = ['w-12', 'w-16', 'w-14'] as const
const CHARTS = [
	{ title: 'w-16', legend: ['w-12', 'w-24'] },
	{ title: 'w-14', legend: ['w-12', 'w-20', 'w-24'] },
] as const

export function DashboardHomePageSkeleton() {
	return (
		<DashboardHomeLayout>
			<div className="mb-10">
				<Skeleton className="h-14 w-48 rounded-lg" />
				<div className="mt-2 h-5 flex items-center">
					<Skeleton className="h-3.5 w-64 max-w-full" />
				</div>
			</div>

			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mb-8">
				{STAT_CARDS.map((width) => (
					<div
						key={width}
						className="rounded-xl border border-border bg-card p-5 flex flex-col gap-1"
					>
						<div className="h-4 flex items-center">
							<Skeleton className={`h-3 ${width}`} />
						</div>
						<div className="h-8 flex items-center">
							<Skeleton className="h-6 w-20" />
						</div>
						<div className="h-4 flex items-center">
							<Skeleton className="h-3 w-16" />
						</div>
					</div>
				))}
			</div>

			<div className="w-full flex flex-col gap-6">
				{CHARTS.map((chart) => (
					<div
						key={chart.title}
						className="rounded-xl border border-border bg-card p-5"
					>
						<div className="mb-4">
							<div className="h-4 flex items-center">
								<Skeleton className={`h-3 ${chart.title}`} />
							</div>
							<div className="mt-0.5 h-5 flex items-center">
								<Skeleton className="h-3.5 w-24" />
							</div>
							<Skeleton className="h-3 w-36 mt-2" />
						</div>
						<div className="h-40">
							<ChartSkeleton aria-hidden="true" />
						</div>
						<div className="flex items-center gap-4 mt-3 h-4">
							{chart.legend.map((width) => (
								<Skeleton key={width} className={`h-3 ${width}`} />
							))}
						</div>
					</div>
				))}
			</div>
		</DashboardHomeLayout>
	)
}
