import type { ReactNode } from 'react'
import type { PageLayoutProps } from '@/shared/types'

interface Props extends PageLayoutProps {
	/** Controls on the right of the header, such as the layout switcher. */
	actions?: ReactNode
}

export function HomeBankLayout({ actions, children, testId }: Props) {
	return (
		<div data-testid={testId} className="h-full flex flex-col">
			<header className="h-14 flex items-center justify-between gap-3 px-4 sm:px-8 border-b border-border shrink-0">
				<h1 className="text-sm font-semibold whitespace-nowrap text-foreground tracking-tight">
					Home Bank
				</h1>
				{actions}
			</header>

			{/* Each layout sets its own width: some use the whole screen. */}
			<div className="flex-1 overflow-auto p-4 sm:p-8">{children}</div>
		</div>
	)
}
