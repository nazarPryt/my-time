import { createFileRoute } from '@tanstack/react-router'
import {
	PermessoStatusPage,
	PermessoStatusPageSkeleton,
} from '@/pages/permesso-status'

export const Route = createFileRoute('/dashboard/permesso-status')({
	staticData: { pageSkeleton: PermessoStatusPageSkeleton },
	component: PermessoStatusPage,
})
