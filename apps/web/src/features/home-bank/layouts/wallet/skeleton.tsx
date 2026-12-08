import { Skeleton } from '@/shared/ui/skeleton'

const CARDS = ['all', 'first', 'second'] as const
const MONTHS = ['w-12', 'w-11', 'w-11', 'w-12'] as const
const DAYS = [
	{ day: 'today', rows: ['w-1/3', 'w-2/5'] },
	{ day: 'earlier', rows: ['w-1/4'] },
] as const

/** Wallet while loading: the card rail, the quick bar, the feed and the side panel. */
export function LayoutSkeleton() {
	return (
		<div className="mx-auto max-w-[1240px]">
			<div className="-mx-4 mb-1.5 flex gap-2.5 overflow-hidden px-4 pt-1.5 pb-3 sm:-mx-1.5 sm:px-1.5 md:gap-3.5 md:pb-3.5">
				{CARDS.map((card) => (
					<Skeleton
						key={card}
						className="h-[92px] shrink-0 basis-[44%] rounded-2xl md:h-[124px] md:basis-[220px] md:rounded-[18px]"
					/>
				))}
			</div>

			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
				<div className="grid w-full grid-cols-2 gap-2.5 md:w-auto md:grid-cols-[200px_200px]">
					<Skeleton className="h-14 rounded-2xl" />
					<Skeleton className="h-14 rounded-2xl" />
				</div>
				<div className="flex gap-2">
					{MONTHS.map((width, index) => (
						<Skeleton
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed list
							key={index}
							className={`h-9 ${width} rounded-full`}
						/>
					))}
				</div>
			</div>

			<div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
				<div className="overflow-hidden rounded-2xl border border-border bg-card">
					<div className="space-y-2 border-b border-border px-4 py-3.5">
						<Skeleton className="h-4 w-44" />
						<Skeleton className="h-3 w-28" />
					</div>
					{DAYS.map(({ day, rows }) => (
						<div key={day} className="px-4 pt-3.5 pb-1">
							<div className="mb-2 flex justify-between">
								<Skeleton className="h-3 w-20" />
								<Skeleton className="h-3 w-16" />
							</div>
							{rows.map((width) => (
								<div key={width} className="flex items-center gap-3 py-3">
									<Skeleton className="size-10 shrink-0 rounded-full" />
									<div className="flex-1 space-y-2">
										<Skeleton className={`h-3.5 ${width}`} />
										<Skeleton className="h-3 w-20" />
									</div>
									<Skeleton className="h-4 w-20" />
								</div>
							))}
						</div>
					))}
				</div>
				<div className="space-y-4 rounded-2xl border border-border bg-card p-[18px]">
					<Skeleton className="h-4 w-32" />
					<Skeleton className="h-9 w-40" />
					<Skeleton className="h-3 w-28" />
					<Skeleton className="h-2.5 w-full rounded-full" />
					<Skeleton className="h-2.5 w-full rounded-full" />
				</div>
			</div>
		</div>
	)
}
