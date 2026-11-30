import { Badge } from '@/shared/ui/badge'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'

interface Props {
	connected: boolean
	waitingLink: string | null
}

export function TelegramStatus({ connected, waitingLink }: Props) {
	if (connected) {
		return (
			<Badge data-testid={T.telegramStatus} variant="success">
				Connected
			</Badge>
		)
	}

	if (waitingLink) {
		return (
			<p
				data-testid={T.telegramPending}
				className="text-sm text-muted-foreground"
			>
				Tap "Start" in Telegram to finish connecting. Telegram didn't open?{' '}
				<a
					data-testid={T.telegramOpenLink}
					href={waitingLink}
					target="_blank"
					rel="noopener noreferrer"
					className="text-foreground underline underline-offset-4"
				>
					Open Telegram
				</a>
			</p>
		)
	}

	return (
		<Badge data-testid={T.telegramStatus} variant="outline">
			Not connected
		</Badge>
	)
}
