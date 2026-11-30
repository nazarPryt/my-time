export const TELEGRAM_BOT_NAME = 'home-bank'
export const TELEGRAM_LINK_TTL_MS = 10 * 60_000
export const TELEGRAM_DRAFT_TTL_MS = 10 * 60_000
// The library waits up to 5 minutes per call by default; a slow Telegram must not hold a request that long.
export const TELEGRAM_API_TIMEOUT_MS = 10_000
export const TELEGRAM_MAX_RETRY_AFTER_MS = 5_000

export const TELEGRAM_COMMANDS = {
	start: 'start',
	help: 'help',
	in: 'in',
	out: 'out',
	balance: 'balance',
} as const

/** `callback_data` of the ✅/❌ buttons: `<action>:<draft id>`, well under Telegram's 64 bytes. */
export const TELEGRAM_DRAFT_ACTIONS = {
	save: 'save',
	cancel: 'cancel',
} as const
