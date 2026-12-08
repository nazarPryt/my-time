import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Skeleton } from '@/shared/ui/skeleton'

const TILES = ['spent', 'income', 'per-day', 'biggest'] as const
const ROWS = ['w-2/5', 'w-1/3', 'w-1/2'] as const
const BARS = [
	'h-1/4',
	'h-2/5',
	'h-1/6',
	'h-3/5',
	'h-1/3',
	'h-4/5',
	'h-1/5',
	'h-1/2',
	'h-1/4',
	'h-2/3',
] as const

function Panel({
	className,
	children,
}: {
	className?: string
	children: ReactNode
}) {
	return (
		<div
			className={cn(
				'rounded-2xl border border-border bg-card p-4 sm:p-5',
				className,
			)}
		>
			{children}
		</div>
	)
}

function Hero() {
	return (
		<Panel className="grid gap-4 @4xl:col-span-2 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] @3xl:gap-6">
			<div className="space-y-4">
				<Skeleton className="h-10 w-[200px] rounded-xl" />
				<Skeleton className="h-3 w-32" />
				<Skeleton className="h-12 w-56" />
				<Skeleton className="h-2 w-full rounded-full" />
				<div className="flex justify-between">
					<Skeleton className="h-3 w-36" />
					<Skeleton className="h-3 w-28" />
				</div>
			</div>
			<div className="grid grid-cols-2 gap-2.5">
				{TILES.map((tile) => (
					<div
						key={tile}
						className="space-y-2 rounded-xl border border-border p-3.5"
					>
						<Skeleton className="h-3 w-14" />
						<Skeleton className="h-5 w-20" />
						<Skeleton className="h-3 w-24" />
					</div>
				))}
			</div>
		</Panel>
	)
}

/** Month Insights while loading: the month's numbers, where it went, the chart, the list and balances. */
export function LayoutSkeleton() {
	return (
		<div className="@container mx-auto max-w-[1240px] pb-24 md:pb-0">
			<div className="mb-5 hidden justify-end md:flex">
				<Skeleton className="h-9 w-40 rounded-lg" />
			</div>

			<div className="grid items-start gap-3.5 sm:gap-5 @4xl:grid-cols-[minmax(0,1fr)_330px]">
				<Hero />

				<div className="grid gap-3.5 sm:gap-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @4xl:col-span-2">
					<Panel className="space-y-4">
						<Skeleton className="h-4 w-28" />
						{ROWS.map((width) => (
							<div key={width} className="flex items-center gap-3">
								<Skeleton className="size-9 shrink-0 rounded-lg" />
								<div className="flex-1 space-y-2">
									<Skeleton className={`h-3.5 ${width}`} />
									<Skeleton className="h-1.5 w-full rounded-full" />
								</div>
							</div>
						))}
					</Panel>
					<Panel className="space-y-4">
						<Skeleton className="h-4 w-32" />
						<div className="flex h-40 items-end gap-2">
							{BARS.map((height, index) => (
								<Skeleton
									// biome-ignore lint/suspicious/noArrayIndexKey: fixed list
									key={index}
									className={`flex-1 rounded-sm ${height}`}
								/>
							))}
						</div>
					</Panel>
				</div>

				<Panel className="space-y-4">
					<Skeleton className="h-4 w-32" />
					{ROWS.map((width) => (
						<div key={width} className="flex items-center gap-3">
							<Skeleton className="size-9 shrink-0 rounded-full" />
							<div className="flex-1 space-y-2">
								<Skeleton className={`h-3.5 ${width}`} />
								<Skeleton className="h-3 w-20" />
							</div>
							<Skeleton className="h-4 w-16" />
						</div>
					))}
				</Panel>
				<Panel className="space-y-4 @4xl:col-start-2">
					<Skeleton className="h-3 w-24" />
					<Skeleton className="h-8 w-36" />
					<Skeleton className="h-4 w-full" />
					<Skeleton className="h-4 w-full" />
				</Panel>
			</div>
		</div>
	)
}
