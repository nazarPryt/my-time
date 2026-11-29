import { PermessoSkeleton } from '@/features/permesso'
import { PermessoStatusLayout } from './permesso-status-layout'

export function PermessoStatusPageSkeleton() {
	return (
		<PermessoStatusLayout>
			<PermessoSkeleton />
		</PermessoStatusLayout>
	)
}
