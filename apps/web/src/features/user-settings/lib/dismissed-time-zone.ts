const DISMISSED_KEY = 'user-settings:time-zone-suggestion-dismissed'

/** One suggestion: this device's timezone against the account's. */
export function suggestionKey(device: string, account: string): string {
	return `${device}|${account}`
}

/**
 * The suggestion this browser said no to. A move to yet another timezone
 * is a new suggestion, so it shows again.
 */
export function readDismissedSuggestion(): string | null {
	try {
		return localStorage.getItem(DISMISSED_KEY)
	} catch {
		return null
	}
}

export function rememberDismissedSuggestion(key: string) {
	try {
		localStorage.setItem(DISMISSED_KEY, key)
	} catch {
		// Storage blocked (private window): it is dismissed until a reload.
	}
}
