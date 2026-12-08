import { WorkoutHeader } from '@/features/workout'
import type { PageLayoutProps } from '@/shared/types'

export function WorkoutLayout({ children, testId }: PageLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<WorkoutHeader />

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-sm mx-auto space-y-4">{children}</div>
			</div>
		</div>
	)
}
