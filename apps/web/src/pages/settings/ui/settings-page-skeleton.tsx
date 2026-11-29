import { Skeleton } from '@/shared/ui/skeleton'

const SECTIONS = [
	{ title: 'w-14', rows: 2 },
	{ title: 'w-24', rows: 2 },
	{ title: 'w-24', rows: 1 },
] as const

/** Mirrors `SettingsPage`: header and its three sections. */
export function SettingsPageSkeleton() {
	return (
		<div className="h-full flex flex-col">
			<div className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<Skeleton className="h-4 w-16" />
			</div>

			<div className="flex-1 overflow-hidden px-4 sm:px-8 py-2">
				<div className="max-w-2xl">
					{SECTIONS.map(({ title, rows }) => (
						<div
							key={title + rows}
							className="py-6 border-b border-border last:border-0 flex flex-col sm:flex-row gap-3 sm:gap-8"
						>
							<div className="sm:w-52 shrink-0 space-y-2">
								<Skeleton className={`h-4 ${title}`} />
								<Skeleton className="h-3 w-40" />
							</div>
							<div className="flex-1 max-w-sm space-y-2">
								{Array.from({ length: rows }, (_, row) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
									<Skeleton key={row} className="h-9 w-full" />
								))}
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	)
}
