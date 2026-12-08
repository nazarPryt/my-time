import { createFileRoute } from '@tanstack/react-router'
import { SettingsPage, SettingsPageSkeleton } from '@/pages/settings'

export const Route = createFileRoute('/dashboard/settings')({
	staticData: { pageSkeleton: SettingsPageSkeleton },
	component: SettingsPage,
})
