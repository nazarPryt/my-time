import type { ReactNode } from 'react'

interface TimeTrackerLayoutProps {
	badge: ReactNode
	children: ReactNode
	'data-testid'?: string
}

/** Header and content column shared by the widget and its page skeleton. */
export function TimeTrackerLayout({
	badge,
	children,
	'data-testid': testId,
}: TimeTrackerLayoutProps) {
	return (
		<div className="h-full flex flex-col" data-testid={testId}>
			<div className="min-h-14 flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-medium text-foreground">Time Tracker</h1>
				{badge}
			</div>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-105 mx-auto space-y-4">{children}</div>
			</div>
		</div>
	)
}
