import { EnglishQuizHeader } from '@/features/english-quiz'
import type { PageLayoutProps } from '@/shared/types'

export function EnglishQuizLayout({ children, testId }: PageLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<EnglishQuizHeader />
			<div className="flex-1 overflow-auto p-4 sm:p-8 space-y-4">
				{children}
			</div>
		</div>
	)
}
