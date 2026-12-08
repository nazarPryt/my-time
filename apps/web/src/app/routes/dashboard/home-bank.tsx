import { createFileRoute } from '@tanstack/react-router'
import { requireFeatureFlag } from '@/features/feature-flags'
import { HomeBankPage, HomeBankPageSkeleton } from '@/pages/home-bank'

export const Route = createFileRoute('/dashboard/home-bank')({
	beforeLoad: ({ context }) =>
		requireFeatureFlag(context.featureFlags, 'home-bank'),
	staticData: { pageSkeleton: HomeBankPageSkeleton },
	component: HomeBankPage,
})
