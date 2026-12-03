import type { ReactNode } from 'react'
import { SETTINGS_TEST_IDS } from '../test-ids'

export function SettingsSection({
	title,
	description,
	children,
}: {
	title: string
	description?: string
	children: ReactNode
}) {
	return (
		<section
			data-testid={SETTINGS_TEST_IDS.section}
			className="py-6 border-b border-border last:border-0"
		>
			<div className="flex flex-col sm:flex-row gap-3 sm:gap-8">
				<div className="sm:w-52 shrink-0">
					<h2 className="text-sm font-semibold text-foreground">{title}</h2>
					{description && (
						<p className="mt-1 text-xs text-muted-foreground leading-relaxed">
							{description}
						</p>
					)}
				</div>
				<div className="flex-1 max-w-sm">{children}</div>
			</div>
		</section>
	)
}
