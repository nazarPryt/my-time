import { Globe } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useTimeZoneSync } from '../model/use-time-zone-sync'
import { USER_SETTINGS_TEST_IDS as T } from '../test-ids'

/**
 * Keeps the account's timezone in step with this device (auto mode), and in
 * manual mode offers to switch when the device is somewhere else. Mount it
 * once, in the dashboard shell.
 */
export function TimeZoneSuggestion() {
	const { suggestion, switchToDevice, dismiss } = useTimeZoneSync()

	if (!suggestion) return null

	return (
		<aside
			data-testid={T.timeZoneSuggestion}
			aria-label="Timezone suggestion"
			className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-muted/50 px-4 py-2 text-xs sm:px-8"
		>
			<Globe
				size={14}
				strokeWidth={1.75}
				className="shrink-0 text-muted-foreground"
			/>
			<span className="text-foreground">
				Your device is in {suggestion.device}, your account uses{' '}
				{suggestion.account}. Switch?
			</span>
			<div className="ml-auto flex gap-1.5">
				<Button
					size="xs"
					data-testid={T.timeZoneSuggestionSwitch}
					onClick={switchToDevice}
				>
					Switch
				</Button>
				<Button
					size="xs"
					variant="ghost"
					data-testid={T.timeZoneSuggestionDismiss}
					onClick={dismiss}
				>
					Not now
				</Button>
			</div>
		</aside>
	)
}
