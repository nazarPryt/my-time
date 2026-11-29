import type { ReactNode } from 'react'

interface HomeBankLayoutProps {
	actions?: ReactNode
	children: ReactNode
	'data-testid'?: string
}

/** Header and content column shared by the widget and its page skeleton. */
export function HomeBankLayout({
	actions,
	children,
	'data-testid': testId,
}: HomeBankLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center justify-between gap-4 px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Home Bank
				</h1>
				{actions}
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
					{children}
				</div>
			</div>
		</div>
	)
}
