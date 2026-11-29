import { BlockListEditorSkeleton } from '@/features/site-blocking'
import { useIsMobileDevice } from '@/shared/lib/use-is-mobile-device'
import { Skeleton } from '@/shared/ui/skeleton'
import { SiteBlockingLayout } from './site-blocking-layout'

/** Mirrors `SiteBlockingPage` while the block list loads. */
export function SiteBlockingPageSkeleton() {
	const isMobileDevice = useIsMobileDevice()

	return (
		<SiteBlockingLayout
			badge={!isMobileDevice && <Skeleton className="h-6 w-28 rounded-full" />}
		>
			<BlockListEditorSkeleton />
		</SiteBlockingLayout>
	)
}
