import type { ReactNode } from 'react'
import { WorkoutHeader } from '@/features/workout'

interface WorkoutLayoutProps {
	children: ReactNode
	'data-testid'?: string
}

/** Header and content column shared by the page and its skeleton. */
export function WorkoutLayout({
	children,
	'data-testid': testId,
}: WorkoutLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<WorkoutHeader />

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-sm mx-auto space-y-4">{children}</div>
			</div>
		</div>
	)
}
