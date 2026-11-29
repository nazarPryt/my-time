import type { PageLayoutProps } from '@/shared/types'

export function HomeBankLayout({ children, testId }: PageLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Home Bank
				</h1>
			</header>

			<div className="flex-1 overflow-auto p-4 sm:p-8">
				<div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
					{children}
				</div>
			</div>
		</div>
	)
}
