import { getRouteApi } from '@tanstack/react-router'
import { isFeatureEnabled } from '@/features/feature-flags'
import { SETTINGS_TEST_IDS } from '../test-ids'
import { HomeBankSettings } from './home-bank-settings'
import { SettingsLayout } from './settings-layout'
import { SettingsSection } from './settings-section'

const dashboardRoute = getRouteApi('/dashboard')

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
	const { featureFlags } = dashboardRoute.useRouteContext()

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

			{isFeatureEnabled(featureFlags, 'home-bank') && <HomeBankSettings />}
		</SettingsLayout>
	)
}
