import {
	type BankTransaction,
	type MoneyLine,
	type MoneyLineAccount,
	type MoneyLineCategory,
	type MoneyLineContext,
	readMoneyLine,
} from '@my-time/contracts'

/** At most this many categories when the dropdown lists them all. */
export const SUGGESTIONS_MAX = 6

/** The name as the line spells it: "Eating  Out" → "eating out". */
export function lineName(name: string): string {
	return name.toLowerCase().split(/\s+/).filter(Boolean).join(' ')
}

/** Most used in `transactions` first; ties keep the given order. */
export function rankCategories<Category extends { id: string }>(
	categories: readonly Category[],
	transactions: readonly Pick<BankTransaction, 'categoryId'>[],
): Category[] {
	const uses = new Map<string, number>()
	for (const { categoryId } of transactions)
		if (categoryId) uses.set(categoryId, (uses.get(categoryId) ?? 0) + 1)
	return categories
		.map((category, index) => ({ category, index }))
		.sort(
			(a, b) =>
				(uses.get(b.category.id) ?? 0) - (uses.get(a.category.id) ?? 0) ||
				a.index - b.index,
		)
		.map(({ category }) => category)
}

/**
 * The categories the dropdown offers for the line as typed: those the word
 * being typed starts, or the most used ones after the amount and a space.
 */
export function suggestionsFor<Category extends MoneyLineCategory>(
	line: MoneyLine<Category, unknown>,
	text: string,
	ranked: readonly Category[],
): Category[] {
	const { category } = line
	const typingIt =
		category.status !== 'missing' && category.span.end === text.length
	if (category.status === 'partial' && typingIt)
		return ranked.filter((c) => category.options.includes(c))
	if (category.status === 'found' && !category.complete && typingIt)
		return [category.category]
	if (
		line.amount.status === 'ok' &&
		category.status === 'missing' &&
		/\s$/.test(text)
	) {
		const kind = line.kind.from === 'typed' ? line.kind.kind : null
		return ranked
			.filter((c) => !kind || c.kind === kind)
			.slice(0, SUGGESTIONS_MAX)
	}
	return []
}

/**
 * The text with `category` written in for the word typed for it (or after
 * the amount), then a space for what comes next. A name both kinds have
 * would read as the expense, so the income one gets a "+".
 */
export function withCategory<
	Category extends MoneyLineCategory,
	Account extends MoneyLineAccount,
>(
	text: string,
	line: MoneyLine<Category, Account>,
	category: Category,
	context: MoneyLineContext<Category, Account>,
): string {
	const before =
		line.category.status === 'missing'
			? text
			: text.slice(0, line.category.span.start)
	const next = `${before}${lineName(category.name)} `
	const read = readMoneyLine(next, context).category
	if (read.status === 'found' && read.category.id === category.id) return next
	const sign = category.kind === 'income' ? '+' : '-'
	return `${sign}${next.trimStart()}`
}
