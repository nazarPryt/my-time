import { Skeleton } from '@/shared/ui/skeleton'
import { SiteListSkeleton } from './site-list-skeleton'

/** Mirrors `BlockListEditor` while the list loads: add form and list card. */
export function BlockListEditorSkeleton() {
	return (
		<>
			<div className="flex gap-2">
				<Skeleton className="h-9 flex-1" />
				<Skeleton className="h-9 w-16" />
			</div>
			<div className="rounded-xl border border-border bg-card overflow-hidden">
				<SiteListSkeleton />
			</div>
		</>
	)
}
