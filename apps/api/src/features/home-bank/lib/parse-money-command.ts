import { MAX_AMOUNT_MINOR, parseAmountToMinor } from '@my-time/contracts'

type Named = { id: string; name: string }

export type MoneyCommandProblem = 'usage' | 'amount' | 'category' | 'account'

export type ParsedMoneyCommand =
	| { ok: true; amountMinor: number; categoryId: string; accountId: string }
	| { ok: false; problem: MoneyCommandProblem }

/** Lowercase words, so "Eating  out" and "eating out" compare equal. */
function words(text: string): string[] {
	return text.toLowerCase().split(/\s+/).filter(Boolean)
}

function startsWithWords(text: string[], prefix: string[]): boolean {
	return prefix.every((word, i) => text[i] === word)
}

function sameWords(a: string[], b: string[]): boolean {
	return a.length === b.length && startsWithWords(a, b)
}

/**
 * Reads the text after `/in` or `/out`: `<amount> <category> [account]`.
 * Names may contain spaces and match case-insensitively; no account means the default one.
 */
export function parseMoneyCommand(
	text: string,
	categories: Named[],
	accounts: (Named & { isDefault: boolean })[],
): ParsedMoneyCommand {
	const [amountText, ...rest] = words(text)
	if (!amountText || rest.length === 0) return { ok: false, problem: 'usage' }

	const amountMinor = parseAmountToMinor(amountText)
	if (
		amountMinor === null ||
		amountMinor <= 0 ||
		amountMinor > MAX_AMOUNT_MINOR
	)
		return { ok: false, problem: 'amount' }

	// Longest name first, but a shorter one wins when only it leaves a known account:
	// "eating out card" is "Eating out" + "card", or "Eating" + "Out card".
	const candidates = categories
		.map((category) => ({ category, nameWords: words(category.name) }))
		.filter(({ nameWords }) => startsWithWords(rest, nameWords))
		.sort((a, b) => b.nameWords.length - a.nameWords.length)
	if (candidates.length === 0) return { ok: false, problem: 'category' }

	for (const { category, nameWords } of candidates) {
		const accountWords = rest.slice(nameWords.length)
		const account =
			accountWords.length === 0
				? accounts.find((a) => a.isDefault)
				: accounts.find((a) => sameWords(words(a.name), accountWords))
		if (account)
			return {
				ok: true,
				amountMinor,
				categoryId: category.id,
				accountId: account.id,
			}
	}
	return { ok: false, problem: 'account' }
}
