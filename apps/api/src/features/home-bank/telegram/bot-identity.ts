// Kept apart from bot.ts so the service can build links without importing the bot (an import cycle).
let botUsername: string | undefined

export function setHomeBankBotUsername(username: string | undefined) {
	botUsername = username
}

export function isHomeBankBotRunning(): boolean {
	return botUsername !== undefined
}

export function buildHomeBankDeepLink(linkToken: string): string | null {
	if (!botUsername) return null
	return `https://t.me/${botUsername}?start=${linkToken}`
}
