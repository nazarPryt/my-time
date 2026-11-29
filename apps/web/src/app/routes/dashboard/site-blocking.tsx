import { createFileRoute } from '@tanstack/react-router'
import {
	SiteBlockingPage,
	SiteBlockingPageSkeleton,
} from '@/pages/site-blocking'

export const Route = createFileRoute('/dashboard/site-blocking')({
	staticData: { pageSkeleton: SiteBlockingPageSkeleton },
	component: SiteBlockingPage,
})
