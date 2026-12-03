import { HomeBankLayoutPicker } from '@/features/home-bank'
import {
	useUpdateUserSettings,
	useUserSettings,
} from '@/features/user-settings'
import { Skeleton } from '@/shared/ui/skeleton'
import { SETTINGS_TEST_IDS } from '../test-ids'
import { SettingsSection } from './settings-section'

const LOADING_ROWS = ['a', 'b', 'c'] as const

function LayoutChoice() {
	const settings = useUserSettings()
	const update = useUpdateUserSettings()

	if (!settings) {
		return (
			<div className="grid gap-2">
				{LOADING_ROWS.map((row) => (
					<Skeleton key={row} className="h-20 w-full rounded-xl" />
				))}
			</div>
		)
	}

	return (
		<div className="space-y-2">
			<HomeBankLayoutPicker
				value={settings.homeBank.layout}
				onChange={(layout) => update.mutate({ homeBank: { layout } })}
			/>
			{update.isError && (
				<p
					data-testid={SETTINGS_TEST_IDS.saveError}
					role="alert"
					className="text-xs text-destructive"
				>
					Couldn't save the layout. Check your connection and pick it again.
				</p>
			)}
		</div>
	)
}

export function HomeBankSettings() {
	return (
		<SettingsSection
			title="Home Bank"
			description="How the Home Bank page looks. Your accounts and entries are the same in every layout."
		>
			<LayoutChoice />
		</SettingsSection>
	)
}
