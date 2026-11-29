import { createFileRoute } from '@tanstack/react-router'
import {
	PermessoPageSkeleton,
	PermessoStatusPage,
} from '@/pages/permesso-status'

export const Route = createFileRoute('/dashboard/permesso-status')({
	staticData: { pageSkeleton: PermessoPageSkeleton },
	component: PermessoStatusPage,
})
