import { Skeleton } from '@/shared/ui/skeleton'

const TOTALS = ['income', 'spent', 'net'] as const
const WEEKS = 6
const DAYS_IN_WEEK = 7
const CELLS = Array.from({ length: WEEKS * DAYS_IN_WEEK }, (_, i) => i)
const ACCOUNTS = ['first', 'second'] as const

/** Calendar while loading: month and totals, the month grid, the day panel and the accounts. */
export function LayoutSkeleton() {
	return (
		<div className="@container/cal mx-auto max-w-[1280px] space-y-4 sm:space-y-5">
			<div className="flex flex-wrap items-center gap-x-6 gap-y-3">
				<Skeleton className="h-10 w-full rounded-xl @2xl/cal:w-[204px]" />
				<div className="grid w-full grid-cols-3 gap-2 @2xl/cal:w-auto">
					{TOTALS.map((total) => (
						<div
							key={total}
							className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-2 py-2 sm:px-3 sm:py-2.5 @2xl/cal:min-w-[150px]"
						>
							<Skeleton className="size-8 shrink-0 rounded-lg max-sm:hidden" />
							<div className="min-w-0 flex-1 space-y-1.5">
								<Skeleton className="h-2.5 w-10" />
								<Skeleton className="h-4 w-full max-w-20" />
							</div>
						</div>
					))}
				</div>
				<div className="hidden flex-1 justify-end @2xl/cal:flex">
					<Skeleton className="h-9 w-36 rounded-lg" />
				</div>
			</div>

			<div className="grid items-start gap-3.5 @4xl/cal:grid-cols-[minmax(0,1fr)_340px] @4xl/cal:gap-5 @6xl/cal:grid-cols-[minmax(0,1fr)_360px]">
				<div className="rounded-xl border border-border bg-card p-1.5 @2xl/cal:p-2.5">
					<div className="grid grid-cols-7 gap-1 @2xl/cal:gap-1.5">
						{CELLS.map((cell) => (
							<Skeleton
								key={cell}
								className="aspect-square rounded-lg @2xl/cal:aspect-auto @2xl/cal:h-[88px]"
							/>
						))}
					</div>
				</div>
				<div className="space-y-4 rounded-xl border border-border bg-card p-4">
					<Skeleton className="mx-auto h-5 w-52" />
					<Skeleton className="h-3 w-24" />
					<Skeleton className="h-10 w-full rounded-lg" />
					<Skeleton className="h-10 w-full rounded-lg" />
					<Skeleton className="h-10 w-full rounded-lg" />
				</div>
			</div>

			<div className="grid grid-cols-2 gap-2 @2xl/cal:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] @2xl/cal:gap-3">
				{ACCOUNTS.map((account) => (
					<Skeleton key={account} className="h-16 rounded-xl" />
				))}
			</div>
		</div>
	)
}
