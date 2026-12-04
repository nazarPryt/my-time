import { Skeleton } from '@/shared/ui/skeleton'

const STATS = ['in', 'out', 'net'] as const
const PILLS = ['w-24', 'w-20'] as const
const DAYS = [
	{ day: 'today', rows: ['w-2/5', 'w-1/3'] },
	{ day: 'yesterday', rows: ['w-1/4'] },
	{ day: 'earlier', rows: ['w-1/2', 'w-1/3'] },
] as const
const CHIPS = ['w-20', 'w-24', 'w-16'] as const

function Stat() {
	return (
		<div className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-2 py-2 sm:px-3 sm:py-2.5">
			<Skeleton className="size-8 shrink-0 rounded-lg max-sm:hidden" />
			<div className="min-w-0 flex-1 space-y-1.5">
				<Skeleton className="h-2.5 w-8" />
				<Skeleton className="h-4 w-full max-w-20" />
			</div>
		</div>
	)
}

function TransactionsCard() {
	return (
		<div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
			<div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
				<Skeleton className="h-4 w-28" />
				<Skeleton className="h-8 w-32 rounded-lg max-sm:hidden lg:w-56" />
				<Skeleton className="h-8 w-28 rounded-lg" />
			</div>
			{DAYS.map(({ day, rows }) => (
				<div key={day} className="px-4 pt-3 pb-1">
					<div className="mb-2 flex justify-between">
						<Skeleton className="h-3 w-24" />
						<Skeleton className="h-3 w-14" />
					</div>
					{rows.map((width) => (
						<div key={width} className="flex items-center gap-3 py-2.5">
							<Skeleton className="size-9 shrink-0 rounded-lg" />
							<div className="min-w-0 flex-1 space-y-2">
								<Skeleton className={`h-3.5 ${width}`} />
								<Skeleton className="h-3 w-20" />
							</div>
							<Skeleton className="h-4 w-16 shrink-0" />
						</div>
					))}
				</div>
			))}
		</div>
	)
}

function Composer() {
	return (
		<div className="space-y-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
			<Skeleton className="h-4 w-28" />
			<Skeleton className="h-10 w-full rounded-lg" />
			<Skeleton className="h-16 w-full rounded-xl" />
			<div className="space-y-2">
				<Skeleton className="h-3 w-16" />
				<div className="flex gap-2">
					{CHIPS.map((width) => (
						<Skeleton key={width} className={`h-8 ${width} rounded-full`} />
					))}
				</div>
			</div>
			<Skeleton className="h-10 w-full rounded-lg" />
		</div>
	)
}

/** Quick Ledger while loading: month and totals, the list, and the composer beside it on a wide screen. */
export function LayoutSkeleton() {
	return (
		<div className="mx-auto max-w-[1240px]">
			<div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 max-md:mb-3.5">
				<Skeleton className="h-10 w-full rounded-xl md:w-[204px]" />
				<div className="grid grid-cols-3 gap-2 max-lg:w-full lg:min-w-[480px]">
					{STATS.map((stat) => (
						<Stat key={stat} />
					))}
				</div>
			</div>

			<div className="mb-3.5 flex gap-2 lg:hidden">
				{PILLS.map((width) => (
					<div
						key={width}
						className="space-y-2 rounded-xl border border-border bg-card px-3 py-2"
					>
						<Skeleton className="h-3 w-12" />
						<Skeleton className={`h-4 ${width}`} />
					</div>
				))}
			</div>

			<div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_372px]">
				<TransactionsCard />
				<aside className="hidden flex-col gap-4 lg:flex">
					<Composer />
					<Skeleton className="h-40 rounded-xl" />
				</aside>
			</div>
		</div>
	)
}
