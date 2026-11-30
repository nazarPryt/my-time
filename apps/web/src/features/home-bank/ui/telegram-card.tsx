import { Send } from 'lucide-react'
import { useState } from 'react'
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/shared/ui/card'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import type { HomeBankTelegram } from '../model/use-home-bank-telegram'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { TelegramAction } from './telegram-action'
import { TelegramStatus } from './telegram-status'

interface Props {
	telegram: HomeBankTelegram
}

export function TelegramCard({ telegram }: Props) {
	const [confirmingDisconnect, setConfirmingDisconnect] = useState(false)

	if (!telegram.status) return null
	if (!telegram.status.available && !telegram.connected) return null

	return (
		<>
			<Card data-testid={T.telegram}>
				<CardHeader className="flex flex-col gap-3 sm:grid sm:gap-1">
					<CardTitle className="flex items-center gap-2">
						<Send size={16} className="text-muted-foreground shrink-0" />
						Telegram
					</CardTitle>
					<CardDescription>
						Add income and expenses from Telegram with /in, /out and /balance.
					</CardDescription>
					<CardAction className="w-full sm:w-auto [&_button]:w-full [&_button]:min-h-10 sm:[&_button]:w-auto sm:[&_button]:min-h-0">
						<TelegramAction
							telegram={telegram}
							onDisconnect={() => setConfirmingDisconnect(true)}
						/>
					</CardAction>
				</CardHeader>
				<CardContent className="space-y-2">
					<TelegramStatus
						connected={telegram.connected}
						waitingLink={telegram.waitingLink}
					/>
					{telegram.error && (
						<p
							data-testid={T.telegramError}
							role="alert"
							className="text-sm text-destructive"
						>
							{telegram.error}
						</p>
					)}
				</CardContent>
			</Card>

			<ConfirmDialog
				open={confirmingDisconnect}
				onOpenChange={setConfirmingDisconnect}
				title="Disconnect Telegram?"
				description="The bot will stop accepting /in, /out and /balance from your chat until you connect again."
				confirmLabel="Disconnect"
				onConfirm={telegram.disconnect}
			/>
		</>
	)
}
