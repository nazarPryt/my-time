import type { PageLayoutProps } from '@/shared/types'

export function SettingsLayout({ children, testId }: PageLayoutProps) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold text-foreground tracking-tight">
					Settings
				</h1>
			</header>

			<div className="flex-1 overflow-auto px-4 sm:px-8 py-2">
				<div className="max-w-2xl">{children}</div>
			</div>
		</div>
	)
}
