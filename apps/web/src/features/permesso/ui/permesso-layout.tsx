import type { ReactNode } from 'react'

interface PermessoLayoutProps {
	children: ReactNode
	'data-testid'?: string
}

/** Header and content column shared by the widget and its page skeleton. */
export function PermessoLayout({
	children,
	'data-testid': testId,
}: PermessoLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Permesso Status
				</h1>
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-lg mx-auto space-y-4 sm:space-y-6 max-sm:[&_[data-slot=card]]:py-5 max-sm:[&_[data-slot=card]]:gap-4 max-sm:[&_[data-slot=card-header]]:px-4 max-sm:[&_[data-slot=card-content]]:px-4">
					{children}
				</div>
			</div>
		</div>
	)
}
