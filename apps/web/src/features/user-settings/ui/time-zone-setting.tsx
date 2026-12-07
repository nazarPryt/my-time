import {
	describeTimeZone,
	sameTimeZone,
} from '@my-time/client-features/time-zone'
import type { AccountTimeZone } from '@my-time/contracts'
import { Loader2 } from 'lucide-react'
import { useId } from 'react'
import { Skeleton } from '@/shared/ui/skeleton'
import { Switch } from '@/shared/ui/switch'
import { useAccountTimeZoneSetting } from '../model/use-account-time-zone-setting'
import { useMinuteClock } from '../model/use-minute-clock'
import { USER_SETTINGS_TEST_IDS as T } from '../test-ids'
import { TimeZonePicker } from './time-zone-picker'

function automaticHint(
	account: AccountTimeZone,
	device: string,
	now: Date,
): string {
	const here = describeTimeZone(device, now)
	if (account.timeZoneMode === 'auto') {
		return `Follows this device, now in ${here.city}.`
	}
	if (sameTimeZone(account.timeZone, device, now)) {
		return 'Off. Your choice stays when you travel.'
	}
	return `Off. This device is in ${here.city} (${here.offset}).`
}

/**
 * Which timezone decides "today" for the timer, workouts and Home Bank.
 * Automatic follows the device the dashboard was last opened on; picking a
 * timezone turns it off.
 */
export function TimeZoneSetting() {
	const { account, device, save, saving, failed } = useAccountTimeZoneSetting()
	const now = useMinuteClock()
	const labelId = useId()
	const hintId = useId()

	function setAutomatic(automatic: boolean) {
		if (!account) return
		// Automatic takes this device's timezone; Manual keeps the current one.
		const timeZone = automatic ? device : account.timeZone
		save({ timeZone, timeZoneMode: automatic ? 'auto' : 'manual' })
	}

	if (!account) return <Skeleton className="h-32 w-full rounded-lg" />

	return (
		<div data-testid={T.timeZone} className="space-y-2">
			<div className="rounded-lg border border-border bg-card">
				<TimeZonePicker
					value={account.timeZone}
					device={device}
					now={now}
					disabled={saving}
					onChange={(timeZone) => save({ timeZone, timeZoneMode: 'manual' })}
				/>
				<div className="flex items-center gap-3 border-t border-border px-3 py-2.5">
					<div className="min-w-0 flex-1">
						<p id={labelId} className="text-sm text-foreground">
							Set automatically
						</p>
						<p id={hintId} className="text-xs text-muted-foreground">
							{automaticHint(account, device, now)}
						</p>
					</div>
					{saving && (
						<Loader2
							aria-label="Saving"
							size={14}
							className="shrink-0 animate-spin text-muted-foreground"
						/>
					)}
					<Switch
						data-testid={T.timeZoneAuto}
						aria-labelledby={labelId}
						aria-describedby={hintId}
						checked={account.timeZoneMode === 'auto'}
						disabled={saving}
						onCheckedChange={setAutomatic}
					/>
				</div>
			</div>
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
