import { Button } from '@/shared/ui/button'
import type { HomeBankTelegram } from '../model/use-home-bank-telegram'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'

interface Props {
	telegram: HomeBankTelegram
	onDisconnect: () => void
}

export function TelegramAction({ telegram, onDisconnect }: Props) {
	if (telegram.connected) {
		return (
			<Button
				size="sm"
				variant="outline"
				data-testid={T.telegramDisconnect}
				onClick={onDisconnect}
				disabled={telegram.disconnecting}
				isLoading={telegram.disconnecting}
			>
				Disconnect
			</Button>
		)
	}

	return (
		<Button
			size="sm"
			data-testid={T.telegramConnect}
			onClick={telegram.connect}
			disabled={telegram.creatingLink}
			isLoading={telegram.creatingLink}
		>
			Connect Telegram
		</Button>
	)
}
