import type { TimeZoneMode } from '@my-time/contracts'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { useAccountTimeZoneSetting } from '../model/use-account-time-zone-setting'
import { USER_SETTINGS_TEST_IDS as T } from '../test-ids'
import { TimeZonePicker } from './time-zone-picker'

const MODES: { mode: TimeZoneMode; label: string }[] = [
	{ mode: 'auto', label: 'Automatic' },
	{ mode: 'manual', label: 'Manual' },
]

/**
 * Which timezone decides "today" for the timer, workouts and Home Bank.
 * Automatic follows the device the dashboard was last opened on.
 */
export function TimeZoneSetting() {
	const { account, device, save, saving, failed } = useAccountTimeZoneSetting()

	function chooseMode(mode: TimeZoneMode) {
		if (!account || mode === account.timeZoneMode) return
		// Automatic takes this device's timezone; Manual keeps the current one.
		const timeZone = mode === 'auto' ? device : account.timeZone
		save({ timeZone, timeZoneMode: mode })
	}

	if (!account) return <Skeleton className="h-20 w-full rounded-lg" />

	return (
		<div data-testid={T.timeZone} className="space-y-2">
			<fieldset className="flex gap-1.5">
				<legend className="sr-only">Timezone mode</legend>
				{MODES.map(({ mode, label }) => (
					<Button
						key={mode}
						type="button"
						size="sm"
						variant={account.timeZoneMode === mode ? 'secondary' : 'ghost'}
						aria-pressed={account.timeZoneMode === mode}
						disabled={saving}
						data-testid={T.timeZoneMode(mode)}
						onClick={() => chooseMode(mode)}
					>
						{label}
					</Button>
				))}
			</fieldset>
			<TimeZonePicker
				value={account.timeZone}
				device={device}
				disabled={saving || account.timeZoneMode === 'auto'}
				onChange={(timeZone) => save({ timeZone, timeZoneMode: 'manual' })}
			/>
			<p className="text-xs text-muted-foreground">
				Days start at midnight here. This device is in {device}.
			</p>
			{failed && (
				<p
					data-testid={T.timeZoneSaveError}
					role="alert"
					className="text-xs text-destructive"
				>
					Couldn't save the timezone. Check your connection and try again.
				</p>
			)}
		</div>
	)
}
