import { Send } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import {
	type HomeBankTelegram,
	useHomeBankTelegram,
} from '../model/use-home-bank-telegram'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { TelegramAction } from './telegram-action'
import { TelegramStatus } from './telegram-status'

type DotState = 'connected' | 'waiting' | 'error'

const DOTS: Record<DotState, string> = {
	connected: 'bg-green-500',
	waiting: 'bg-amber-400 animate-pulse',
	error: 'bg-destructive',
}

function dotState(telegram: HomeBankTelegram): DotState | null {
	if (telegram.error) return 'error'
	if (telegram.disconnecting) return 'waiting'
	if (telegram.connected) return 'connected'
	if (telegram.waitingLink) return 'waiting'
	return null
}

function badgeLabel(telegram: HomeBankTelegram): string {
	if (telegram.error) return 'Telegram: something went wrong'
	if (telegram.disconnecting) return 'Telegram: disconnecting'
	if (telegram.connected) return 'Telegram: connected'
	if (telegram.waitingLink) return 'Telegram: waiting for Start'
	return 'Telegram: not connected'
}

/**
 * Telegram in the Home Bank header: an icon with a status dot that opens
 * connect / disconnect in a popover. Hidden while the server has no bot.
 */
export function HomeBankTelegramBadge() {
	const telegram = useHomeBankTelegram()
	const titleId = useId()

	const [open, setOpen] = useState(false)
	const [confirmingDisconnect, setConfirmingDisconnect] = useState(false)

	const triggerRef = useRef<HTMLButtonElement>(null)

	const dot = dotState(telegram)
	const label = badgeLabel(telegram)

	function askToDisconnect() {
		setOpen(false)
		setConfirmingDisconnect(true)
	}

	// The dialog opened from the popover, whose button is gone by now: go back to the badge.
	function focusBadge(event: Event) {
		event.preventDefault()
		triggerRef.current?.focus()
	}

	if (!telegram.status) return null
	if (!telegram.status.available && !telegram.connected) return null

	return (
		<>
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<button
						ref={triggerRef}
						type="button"
						data-testid={T.telegramBadge}
						aria-label={label}
						title={label}
						className="relative grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=open]:bg-accent data-[state=open]:text-foreground"
					>
						<Send size={15} aria-hidden />
						{dot && (
							<span
								aria-hidden
								className={cn(
									'absolute top-1 right-1 size-2 rounded-full ring-2 ring-card',
									DOTS[dot],
								)}
							/>
						)}
					</button>
				</PopoverTrigger>
				<PopoverContent
					data-testid={T.telegram}
					aria-labelledby={titleId}
					className="space-y-3"
				>
					<div className="flex items-center justify-between gap-3">
						<div className="flex items-center gap-2 text-sm font-semibold">
							<Send size={15} className="text-muted-foreground" aria-hidden />
							<span id={titleId}>Telegram</span>
						</div>
						<TelegramStatus connected={telegram.connected} waitingLink={null} />
					</div>
					<p className="text-sm text-muted-foreground">
						Add income and expenses from Telegram with /in, /out and /balance.
					</p>
					{telegram.waitingLink && (
						<TelegramStatus
							connected={false}
							waitingLink={telegram.waitingLink}
						/>
					)}
					{telegram.error && (
						<p
							data-testid={T.telegramError}
							role="alert"
							className="text-sm text-destructive"
						>
							{telegram.error}
						</p>
					)}
					<div className="flex justify-end [&_button]:w-full">
						<TelegramAction
							telegram={telegram}
							onDisconnect={askToDisconnect}
						/>
					</div>
				</PopoverContent>
			</Popover>

			<ConfirmDialog
				open={confirmingDisconnect}
				onOpenChange={setConfirmingDisconnect}
				onCloseAutoFocus={focusBadge}
				title="Disconnect Telegram?"
				description="The bot will stop accepting /in, /out and /balance from your chat until you connect again."
				confirmLabel="Disconnect"
				onConfirm={telegram.disconnect}
			/>
		</>
	)
}
