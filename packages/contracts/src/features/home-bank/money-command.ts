import {
	accountNamed,
	categoriesAtStart,
	readPositiveAmount,
	words,
} from './money-command-words'

// The Telegram bot's /in and /out. The web's command bar reads the same
// lines with readMoneyLine (money-line.ts), which accepts more.

type Named = { id: string; name: string }

export type MoneyCommandProblem = 'usage' | 'amount' | 'category' | 'account'

export type ParsedMoneyCommand =
	| { ok: true; amountMinor: number; categoryId: string; accountId: string }
	| { ok: false; problem: MoneyCommandProblem }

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

	const amountMinor = readPositiveAmount(amountText)
	if (amountMinor === null) return { ok: false, problem: 'amount' }

	// Longest name first, but a shorter one wins when only it leaves a known account:
	// "eating out card" is "Eating out" + "card", or "Eating" + "Out card".
	const candidates = categoriesAtStart(rest, categories)
	if (candidates.length === 0) return { ok: false, problem: 'category' }

	for (const { category, length } of candidates) {
		const accountWords = rest.slice(length)
		const account =
			accountWords.length === 0
				? accounts.find((a) => a.isDefault)
				: accountNamed(accountWords, accounts)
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
