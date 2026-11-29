import { PermessoLayout } from './permesso-layout'
import { PermessoSkeleton } from './permesso-skeleton'

/** The widget as it looks while loading, for screens that can't run its queries yet. */
export function PermessoPageSkeleton() {
	return (
		<PermessoLayout>
			<PermessoSkeleton />
		</PermessoLayout>
	)
}
