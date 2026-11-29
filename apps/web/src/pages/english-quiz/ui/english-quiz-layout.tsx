import type { ReactNode } from 'react'
import { EnglishQuizHeader } from '@/features/english-quiz'

interface EnglishQuizLayoutProps {
	children: ReactNode
	'data-testid'?: string
}

/** Header and content column shared by the page and its skeleton. */
export function EnglishQuizLayout({
	children,
	'data-testid': testId,
}: EnglishQuizLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<EnglishQuizHeader />
			<div className="flex-1 overflow-auto p-4 sm:p-8 space-y-4">
				{children}
			</div>
		</div>
	)
}
