import {
	type BankAccount,
	type BankCategory,
	type BankTransactionKind,
	formatMinorAsAmount,
	type MoneyCommandProblem,
} from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import type { MoneyCommand } from './drafts'

// Plain text only (no parse_mode): account and category names are user input.

export const MESSAGES = {
	notLinked:
		'This chat is not connected yet. Open Home Bank in the app and tap "Connect Telegram".',
	flagOff: 'Home Bank is not available for your account.',
	linked: "✅ You're connected! Try /out 12.50 groceries or /balance.",
	alreadyLinked: "✅ You're already connected!",
	linkExpired:
		'That link has expired or was already used. Go back to Home Bank and tap "Connect Telegram" again.',
	disconnected:
		'Disconnected from Home Bank. Connect again from the app any time.',
	noAccounts: 'Create your first account in Home Bank on the web first.',
	draftExpired: 'This entry expired. Send the command again.',
	saving: 'Saving…',
	cancelled: '❌ Cancelled, nothing was saved.',
	alreadySaved: '✅ Already saved.',
	invalidReference:
		'❌ That account or category no longer exists. Send the command again.',
	help: [
		'Home Bank commands:',
		'/out <amount> <category> [account] — add an expense',
		'/in <amount> <category> [account] — add income',
		'/balance — show your account balances',
		'',
		'Example: /out 12.50 groceries cash',
		'Without an account, the default one is used.',
	].join('\n'),
} as const

export const BUTTONS = { save: '✅ Save', cancel: '❌ Cancel' } as const

export function formatMoney(minor: number, currency: string): string {
	return `${formatMinorAsAmount(minor)} ${currency}`
}

export function formatDraft(
	kind: BankTransactionKind,
	amountMinor: number,
	account: BankAccount,
	category: BankCategory,
	occurredOn: string,
): string {
	const sign = kind === 'income' ? '➕' : '➖'
	const day = format(parseISO(occurredOn), 'd MMM')
	return `${sign} ${formatMoney(amountMinor, account.currency)} · ${category.name} · ${account.name} · ${day}`
}

/** One recorded subscription charge: "➖ VPS · 5.00 EUR · Main card · 3 Jan". */
export function formatSubscriptionCharge(
	name: string,
	amountMinor: number,
	account: Pick<BankAccount, 'name' | 'currency'>,
	occurredOn: string,
): string {
	const day = format(parseISO(occurredOn), 'd MMM')
	return `➖ ${name} · ${formatMoney(amountMinor, account.currency)} · ${account.name} · ${day}`
}

/** One message per check, however many bills it recorded. */
export function formatSubscriptionCharges(lines: string[]): string {
	const title =
		lines.length === 1
			? '🔁 Subscription recorded:'
			: `🔁 ${lines.length} subscription charges recorded:`
	return [title, ...lines].join('\n')
}

export function formatSaved(draftLine: string, account: BankAccount): string {
	return `✅ Saved\n${draftLine}\n${account.name} balance: ${formatMoney(account.balanceMinor, account.currency)}`
}

export function formatBalances(accounts: BankAccount[]): string {
	const lines = accounts.map(
		(a) => `${a.name}: ${formatMoney(a.balanceMinor, a.currency)}`,
	)
	return ['Balances:', ...lines].join('\n')
}

export function formatProblem(
	problem: MoneyCommandProblem,
	command: MoneyCommand,
	categories: BankCategory[],
	accounts: BankAccount[],
): string {
	if (problem === 'usage')
		return `Usage: /${command} <amount> <category> [account]\nExample: /${command} 12.50 ${categories[0]?.name.toLowerCase() ?? 'other'}`
	if (problem === 'amount')
		return 'The amount must be a positive number like 12 or 12.50.'
	if (problem === 'category')
		return `Unknown category. Yours: ${categories.map((c) => c.name).join(', ')}`
	return `Unknown account. Yours: ${accounts.map((a) => a.name).join(', ')}`
}
