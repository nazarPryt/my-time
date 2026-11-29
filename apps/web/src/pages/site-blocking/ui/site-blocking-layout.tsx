import type { ReactNode } from 'react'

interface SiteBlockingLayoutProps {
	badge: ReactNode
	children: ReactNode
	'data-testid'?: string
}

/** Header and content column shared by the page and its skeleton. */
export function SiteBlockingLayout({
	badge,
	children,
	'data-testid': testId,
}: SiteBlockingLayoutProps) {
	return (
		<div className="h-full flex flex-col" data-testid={testId}>
			<header className="h-14 flex items-center justify-between px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground">Site Blocking</h1>
				{badge}
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-lg mx-auto space-y-6">{children}</div>
			</div>
		</div>
	)
}
