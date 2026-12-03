import { MAX_AMOUNT_MINOR, parseAmountToMinor } from './money'

// Matching rules shared by the bot's parseMoneyCommand and the web's
// readMoneyLine, so both read names the same way. Not exported from the
// package: callers use those two functions.

type Named = { id: string; name: string }

/** Lowercase words, so "Eating  out" and "eating out" compare equal. */
export function words(text: string): string[] {
	return text.toLowerCase().split(/\s+/).filter(Boolean)
}

export function startsWithWords(text: string[], prefix: string[]): boolean {
	return prefix.every((word, i) => text[i] === word)
}

export function sameWords(a: string[], b: string[]): boolean {
	return a.length === b.length && startsWithWords(a, b)
}

/** A transaction amount: above 0 and at most MAX_AMOUNT_MINOR; null otherwise. */
export function readPositiveAmount(text: string): number | null {
	const minor = parseAmountToMinor(text)
	if (minor === null || minor <= 0 || minor > MAX_AMOUNT_MINOR) return null
	return minor
}

/** The categories whose whole name starts `text`, longest name first (ties keep their order). */
export function categoriesAtStart<Category extends Named>(
	text: string[],
	categories: readonly Category[],
): { category: Category; length: number }[] {
	return categories
		.map((category) => ({ category, nameWords: words(category.name) }))
		.filter(({ nameWords }) => startsWithWords(text, nameWords))
		.sort((a, b) => b.nameWords.length - a.nameWords.length)
		.map(({ category, nameWords }) => ({ category, length: nameWords.length }))
}

/** The account named exactly `text`. */
export function accountNamed<Account extends Named>(
	text: string[],
	accounts: readonly Account[],
): Account | undefined {
	return accounts.find((a) => sameWords(words(a.name), text))
}
