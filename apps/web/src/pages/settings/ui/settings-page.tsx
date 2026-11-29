import type { ReactNode } from 'react'
import { SETTINGS_TEST_IDS } from '../test-ids'
import { SettingsLayout } from './settings-layout'

function SettingsSection({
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

function Placeholder({ label }: { label: string }) {
	return (
		<div
			data-testid={SETTINGS_TEST_IDS.placeholder}
			className="h-9 rounded-md border border-dashed border-border flex items-center px-3"
		>
			<span className="text-xs text-muted-foreground/50">{label}</span>
		</div>
	)
}

export function SettingsPage() {
	return (
		<SettingsLayout testId={SETTINGS_TEST_IDS.page}>
			<SettingsSection
				title="Profile"
				description="Your name and account details."
			>
				<div className="space-y-2">
					<Placeholder label="Display name" />
					<Placeholder label="Email address" />
				</div>
			</SettingsSection>

			<SettingsSection
				title="Preferences"
				description="Timezone and display options."
			>
				<div className="space-y-2">
					<Placeholder label="Timezone" />
					<Placeholder label="Week starts on" />
				</div>
			</SettingsSection>

			<SettingsSection
				title="Appearance"
				description="Theme and visual options."
			>
				<Placeholder label="Theme (light / dark)" />
			</SettingsSection>
		</SettingsLayout>
	)
}
