import {
	type MoneyLineAccount,
	type MoneyLineCategory,
	type MoneyLineContext,
	readMoneyLine,
} from '@my-time/contracts'
import { lineName } from './suggestions'

/** How many letters an example abbreviates a category to. */
const SHORT = 5

/**
 * Lines to try, made from the user's own categories and accounts so each one
 * reads: "12.50 groceries", "62 restaurants yesterday dinner", "+2450 salary",
 * "9.80 resta cash". `ranked` is most used first.
 */
export function buildExamples<
	Category extends MoneyLineCategory,
	Account extends MoneyLineAccount,
>(
	ranked: readonly Category[],
	context: MoneyLineContext<Category, Account>,
): string[] {
	const expenses = ranked.filter((c) => c.kind === 'expense')
	const income = ranked.find((c) => c.kind === 'income')
	const other = context.accounts.find((a) => !a.isDefault)
	const [first, second = first, third = second] = expenses.map((c) =>
		lineName(c.name),
	)
	const lines = [
		first && `12.50 ${first}`,
		second && `62 ${second} yesterday dinner`,
		income && `+2450 ${lineName(income.name)}`,
		third && other && `9.80 ${third.slice(0, SHORT)} ${lineName(other.name)}`,
	]
	return lines.filter(
		(line): line is string =>
			typeof line === 'string' && readMoneyLine(line, context).entry !== null,
	)
}
