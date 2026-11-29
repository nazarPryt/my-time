import { Skeleton } from '@/shared/ui/skeleton'
import { SettingsLayout } from './settings-layout'

const SECTIONS = [
	{ title: 'w-14', rows: 2 },
	{ title: 'w-24', rows: 2 },
	{ title: 'w-24', rows: 1 },
] as const

export function SettingsPageSkeleton() {
	return (
		<SettingsLayout>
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
		</SettingsLayout>
	)
}
