import { format } from 'date-fns'
import type { PageLayoutProps } from '@/shared/types'

export function DashboardHomeLayout({ children, testId }: PageLayoutProps) {
	const today = format(new Date(), 'EEEE, MMMM d')

	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Overview
				</h1>
				<span className="ml-3 text-xs text-muted-foreground">{today}</span>
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">{children}</div>
		</div>
	)
}
