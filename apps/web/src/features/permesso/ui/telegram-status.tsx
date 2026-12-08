import { Badge } from '@/shared/ui/badge'
import { PERMESSO_TEST_IDS } from '../test-ids'

interface Props {
	connected: boolean
	connecting: boolean
}

export function TelegramStatus({ connected, connecting }: Props) {
	if (connected) {
		return (
			<Badge data-testid={PERMESSO_TEST_IDS.telegramStatus} variant="success">
				Connected
			</Badge>
		)
	}

	if (connecting) {
		return (
			<p
				data-testid={PERMESSO_TEST_IDS.telegramPending}
				className="text-sm text-muted-foreground"
			>
				Opened Telegram — tap "Start" in the chat to finish connecting.
			</p>
		)
	}

	return (
		<Badge data-testid={PERMESSO_TEST_IDS.telegramStatus} variant="destructive">
			Not connected
		</Badge>
	)
}
