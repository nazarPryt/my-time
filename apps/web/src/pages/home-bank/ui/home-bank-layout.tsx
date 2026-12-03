import type { PageLayoutProps } from '@/shared/types'

export function HomeBankLayout({ children, testId }: PageLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Home Bank
				</h1>
			</header>

			{/* Each layout sets its own width: some use the whole screen. */}
			<div className="flex-1 overflow-auto p-4 sm:p-8">{children}</div>
		</div>
	)
}
