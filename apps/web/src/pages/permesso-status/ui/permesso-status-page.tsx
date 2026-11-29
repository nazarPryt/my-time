import { PERMESSO_TEST_IDS, PermessoStatusWidget } from '@/features/permesso'
import { PermessoStatusLayout } from './permesso-status-layout'

export function PermessoStatusPage() {
	return (
		<PermessoStatusLayout testId={PERMESSO_TEST_IDS.page}>
			<PermessoStatusWidget />
		</PermessoStatusLayout>
	)
}
