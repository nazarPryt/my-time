import {
	differenceInCalendarDays,
	format,
	getDay,
	isValid,
	parse,
	parseISO,
	subDays,
} from 'date-fns'
import type { BankTransactionKind } from './categories'
import { formatMinorAsAmount } from './money'
import {
	accountNamed,
	categoriesAtStart,
	readPositiveAmount,
	startsWithWords,
	words,
} from './money-command-words'
import { BANK_TRANSACTION_NOTE_MAX } from './transactions'

// The web's command bar: one line, read as it is typed.
//
//   [in|out|/in|/out|+|-]amount category [account] [day] [note…]
//
// "12.50 resta cash yesterday pizza" is an expense of 12.50 in Restaurants
// from Cash, yesterday, with the note "pizza". The amount, category and
// account read like the Telegram bot's /in and /out (parseMoneyCommand), so a
// line the bot accepts gives the same transaction here. On top of that:
// - a kind word or sign first: `in`, `/in`, `+` (income), `out`, `/out`, `-`;
// - the first letters of a category ("resta") or of an account ("sav");
// - a day: today, yesterday, a weekday (the last one, today included),
//   d/m (the latest such day at most a month ahead) or d/m/yyyy;
// - anything after that is the note.
// Without a kind, the category decides it; a name both kinds have ("Other")
// is the expense.

export type MoneyLineCategory = {
	id: string
	name: string
	kind: BankTransactionKind
}
export type MoneyLineAccount = { id: string; name: string; isDefault: boolean }

export interface MoneyLineContext<
	Category extends MoneyLineCategory,
	Account extends MoneyLineAccount,
> {
	categories: readonly Category[]
	accounts: readonly Account[]
	/** "2026-11-26": the day "today", "yesterday" and weekdays count from. */
	today: string
}

/** Where a part of the line sits in the text, to replace it. */
export interface MoneyLineSpan {
	start: number
	end: number
}

export interface MoneyLineKind {
	kind: BankTransactionKind
	/** `typed`: a kind word or sign; `category`: the category's kind; `default`: neither, so an expense. */
	from: 'typed' | 'category' | 'default'
}

export type MoneyLineAmount =
	| { status: 'missing' }
	| { status: 'ok'; minor: number }
	/** Not a number above 0 (or too large); the rest of the line isn't read. */
	| { status: 'invalid'; text: string }

export type MoneyLineCategoryReading<Category> =
	| { status: 'missing' }
	/** `complete`: the whole name was typed, not only its first letters. */
	| {
			status: 'found'
			category: Category
			span: MoneyLineSpan
			complete: boolean
	  }
	/** The first letters of several categories, in the order given. */
	| {
			status: 'partial'
			query: string
			span: MoneyLineSpan
			options: Category[]
	  }
	| { status: 'unknown'; query: string; span: MoneyLineSpan }

export type MoneyLineDay =
	| { status: 'ok'; date: string; typed: boolean }
	/** Looks like d/m but is no such day, like 31/2. */
	| { status: 'invalid'; text: string }

/** What a ready line saves; the shape of a new transaction. */
export interface MoneyLineEntry {
	kind: BankTransactionKind
	amountMinor: number
	categoryId: string
	accountId: string
	occurredOn: string
	note: string | null
}

export interface MoneyLine<Category, Account> {
	/** Nothing typed yet. */
	empty: boolean
	kind: MoneyLineKind
	amount: MoneyLineAmount
	category: MoneyLineCategoryReading<Category>
	/** The default account unless one is named; null only without accounts. */
	account: { account: Account | null; typed: boolean }
	day: MoneyLineDay
	/** Everything after the category, account and day, as typed. */
	note: string
	/** Longer than BANK_TRANSACTION_NOTE_MAX. */
	noteTooLong: boolean
	/** Set once every part reads: what to save. */
	entry: MoneyLineEntry | null
}

interface Token {
	text: string
	lower: string
	start: number
	end: number
}

const KIND_WORDS = new Map<string, BankTransactionKind>([
	['in', 'income'],
	['/in', 'income'],
	['+', 'income'],
	['out', 'expense'],
	['/out', 'expense'],
	['-', 'expense'],
])

const SIGNS: Record<BankTransactionKind, string> = {
	income: '+',
	expense: '-',
}

const WEEKDAYS = new Map<string, number>([
	['sun', 0],
	['sunday', 0],
	['mon', 1],
	['monday', 1],
	['tue', 2],
	['tues', 2],
	['tuesday', 2],
	['wed', 3],
	['wednesday', 3],
	['thu', 4],
	['thur', 4],
	['thurs', 4],
	['thursday', 4],
	['fri', 5],
	['friday', 5],
	['sat', 6],
	['saturday', 6],
])

const DAY = 'yyyy-MM-dd'
/** How far ahead a d/m without a year may land. */
const DAYS_AHEAD_MAX = 31
const DAY_MONTH = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/
/** First letters shorter than this never pick an account, so a short note word stays a note. */
const ACCOUNT_PREFIX_MIN = 3

function tokenize(text: string): Token[] {
	return [...text.matchAll(/\S+/g)].map((match) => ({
		text: match[0],
		lower: match[0].toLowerCase(),
		start: match.index,
		end: match.index + match[0].length,
	}))
}

function spanOf(first: Token, last: Token = first): MoneyLineSpan {
	return { start: first.start, end: last.end }
}

/** "+12" is income and "-12" an expense; a lone "+" or "-" is a kind word instead. */
function signOf(text: string): BankTransactionKind | undefined {
	if (!/^[+-]./.test(text)) return undefined
	return text.startsWith('+') ? 'income' : 'expense'
}

function readAmount(
	token: Token | undefined,
	signAllowed: boolean,
): { amount: MoneyLineAmount; sign?: BankTransactionKind } {
	if (!token) return { amount: { status: 'missing' } }
	const sign = signAllowed ? signOf(token.text) : undefined
	const text = sign ? token.text.slice(1) : token.text
	// "12." on the way to "12.50" is already an amount.
	const minor = readPositiveAmount(text.replace(/[.,]$/, ''))
	if (minor === null)
		return { amount: { status: 'invalid', text: token.text }, sign }
	return { amount: { status: 'ok', minor }, sign }
}

/** The account whose whole name starts `text`, longest name first. */
function accountAtStart<Account extends MoneyLineAccount>(
	text: string[],
	accounts: readonly Account[],
): { account: Account; length: number } | undefined {
	let best: { account: Account; length: number } | undefined
	for (const account of accounts) {
		const name = words(account.name)
		if (name.length === 0 || !startsWithWords(text, name)) continue
		if (!best || name.length > best.length)
			best = { account, length: name.length }
	}
	return best
}

/** The one account whose name starts with these letters. */
function accountByPrefix<Account extends MoneyLineAccount>(
	word: string,
	accounts: readonly Account[],
): Account | undefined {
	if (word.length < ACCOUNT_PREFIX_MIN) return undefined
	const matches = accounts.filter((a) =>
		words(a.name).join(' ').startsWith(word),
	)
	return matches.length === 1 ? matches[0] : undefined
}

function sortedCategories<Category extends MoneyLineCategory>(
	categories: readonly Category[],
	kind: BankTransactionKind | undefined,
): Category[] {
	if (kind) return categories.filter((c) => c.kind === kind)
	// Expense first, so a name both kinds have reads as the expense.
	return [
		...categories.filter((c) => c.kind === 'expense'),
		...categories.filter((c) => c.kind === 'income'),
	]
}

function readCategory<
	Category extends MoneyLineCategory,
	Account extends MoneyLineAccount,
>(
	rest: Token[],
	pool: Category[],
	accounts: readonly Account[],
): { reading: MoneyLineCategoryReading<Category>; length: number } {
	const [first] = rest
	if (!first) return { reading: { status: 'missing' }, length: 0 }

	const restWords = rest.map((t) => t.lower)
	const candidates = categoriesAtStart(restWords, pool)
	if (candidates.length > 0) {
		const after = (length: number) => restWords.slice(length)
		// As the bot: the longest name that leaves nothing or exactly an account,
		// then one followed by an account and more, else the longest.
		const chosen =
			candidates.find(
				({ length }) =>
					after(length).length === 0 || accountNamed(after(length), accounts),
			) ??
			candidates.find(({ length }) =>
				accountAtStart(after(length), accounts),
			) ??
			candidates[0]
		if (chosen) {
			const last = rest[chosen.length - 1]
			return {
				reading: {
					status: 'found',
					category: chosen.category,
					span: spanOf(first, last),
					complete: true,
				},
				length: chosen.length,
			}
		}
	}

	const span = spanOf(first)
	const options = pool.filter((c) =>
		words(c.name).join(' ').startsWith(first.lower),
	)
	const names = new Set(options.map((c) => words(c.name).join(' ')))
	const [only] = options
	if (names.size === 1 && only)
		return {
			reading: { status: 'found', category: only, span, complete: false },
			length: 1,
		}
	if (options.length > 0)
		return {
			reading: { status: 'partial', query: first.text, span, options },
			length: 1,
		}
	return {
		reading: { status: 'unknown', query: first.text, span },
		length: 1,
	}
}

/** d/m (the latest such day at most a month ahead) or d/m/yyyy; null when the word isn't shaped like one. */
function readDate(word: string, today: Date): MoneyLineDay | null {
	const match = DAY_MONTH.exec(word)
	if (!match) return null
	const [, day, month, year] = match
	const on = (y: number) => parse(`${day}/${month}/${y}`, 'd/M/yyyy', today)
	const years = year
		? [Number(year)]
		: [1, 0, -1].map((delta) => today.getFullYear() + delta)
	// Money is mostly logged after it moves; a day soon after today is a bill to come.
	const latest = years
		.map(on)
		.find(
			(date) =>
				isValid(date) &&
				(year !== undefined ||
					differenceInCalendarDays(date, today) <= DAYS_AHEAD_MAX),
		)
	if (!latest) return { status: 'invalid', text: word }
	return { status: 'ok', date: format(latest, DAY), typed: true }
}

function readDay(word: string, today: string): MoneyLineDay | null {
	const day = parseISO(today)
	const typed = (date: Date): MoneyLineDay => ({
		status: 'ok',
		date: format(date, DAY),
		typed: true,
	})
	if (word === 'today') return typed(day)
	if (word === 'yesterday') return typed(subDays(day, 1))
	const weekday = WEEKDAYS.get(word)
	if (weekday !== undefined)
		return typed(subDays(day, (getDay(day) - weekday + 7) % 7))
	return readDate(word, day)
}

function kindOf(
	typed: BankTransactionKind | undefined,
	category: MoneyLineCategoryReading<MoneyLineCategory>,
): MoneyLineKind {
	if (typed) return { kind: typed, from: 'typed' }
	if (category.status === 'found')
		return { kind: category.category.kind, from: 'category' }
	return { kind: 'expense', from: 'default' }
}

function entryOf(
	line: Omit<MoneyLine<MoneyLineCategory, MoneyLineAccount>, 'entry'>,
): MoneyLineEntry | null {
	const { amount, category, account, day } = line
	if (amount.status !== 'ok' || category.status !== 'found') return null
	if (!account.account || day.status !== 'ok' || line.noteTooLong) return null
	return {
		kind: line.kind.kind,
		amountMinor: amount.minor,
		categoryId: category.category.id,
		accountId: account.account.id,
		occurredOn: day.date,
		note: line.note || null,
	}
}

/** Reads a command-bar line as far as it goes; `entry` is set once it can be saved. */
export function readMoneyLine<
	Category extends MoneyLineCategory,
	Account extends MoneyLineAccount,
>(
	text: string,
	{ categories, accounts, today }: MoneyLineContext<Category, Account>,
): MoneyLine<Category, Account> {
	const tokens = tokenize(text)
	const defaultAccount = accounts.find((a) => a.isDefault) ?? accounts[0]
	let at = 0

	let typedKind = tokens[0] && KIND_WORDS.get(tokens[0].lower)
	if (typedKind) at++

	const { amount, sign } = readAmount(tokens[at], !typedKind)
	typedKind ??= sign
	if (amount.status !== 'missing') at++

	const blank = {
		empty: tokens.length === 0,
		amount,
		category: { status: 'missing' } as const,
		account: { account: defaultAccount ?? null, typed: false },
		day: { status: 'ok', date: today, typed: false } as const,
		note: '',
		noteTooLong: false,
		entry: null,
	}
	if (amount.status !== 'ok')
		return { ...blank, kind: kindOf(typedKind, blank.category) }

	const pool = sortedCategories(categories, typedKind)
	const { reading: category, length } = readCategory(
		tokens.slice(at),
		pool,
		accounts,
	)
	at += length

	// The account and the day, in either order, then the note.
	let account: Account | undefined
	let day: MoneyLineDay | undefined
	let noteStart: number | undefined
	while (at < tokens.length && noteStart === undefined) {
		const token = tokens[at] as Token
		const exact = account
			? undefined
			: accountAtStart(
					tokens.slice(at).map((t) => t.lower),
					accounts,
				)
		const named = day ? null : readDay(token.lower, today)
		// A day word beats an account's first letters: "mon" is Monday, "mono" Monobank.
		const prefixed =
			account || exact || named
				? undefined
				: accountByPrefix(token.lower, accounts)
		if (exact) {
			account = exact.account
			at += exact.length
		} else if (named) {
			day = named
			at++
		} else if (prefixed) {
			account = prefixed
			at++
		} else noteStart = token.start
	}

	const note = noteStart === undefined ? '' : text.slice(noteStart).trim()
	const line = {
		...blank,
		kind: kindOf(typedKind, category),
		category,
		account: account
			? { account, typed: true }
			: { account: defaultAccount ?? null, typed: false },
		day: day ?? blank.day,
		note,
		noteTooLong: note.length > BANK_TRANSACTION_NOTE_MAX,
	}
	return { ...line, entry: entryOf(line) }
}

type Explicit = { kind: boolean; account: boolean; day: boolean }

// Shortest first: the line adds a sign, the account or the day only when
// leaving it out would read back as something else.
const EXPLICIT: Explicit[] = [
	{ kind: false, account: false, day: false },
	{ kind: true, account: false, day: false },
	{ kind: false, account: true, day: false },
	{ kind: false, account: false, day: true },
	{ kind: true, account: true, day: false },
	{ kind: true, account: false, day: true },
	{ kind: false, account: true, day: true },
	{ kind: true, account: true, day: true },
]

function dayWord(
	date: string,
	today: string,
	explicit: boolean,
): string | undefined {
	if (date === today) return explicit ? 'today' : undefined
	const day = parseISO(date)
	if (date === format(subDays(parseISO(today), 1), DAY)) return 'yesterday'
	const short = format(day, 'd/M')
	const read = readDate(short, parseISO(today))
	if (read?.status === 'ok' && read.date === date) return short
	return format(day, 'd/M/yyyy')
}

function sameEntry(
	read: MoneyLineEntry | null,
	entry: MoneyLineTransaction,
): boolean {
	return (
		read !== null &&
		read.kind === entry.kind &&
		read.amountMinor === entry.amountMinor &&
		read.categoryId === entry.categoryId &&
		read.accountId === entry.accountId &&
		read.occurredOn === entry.occurredOn &&
		(read.note ?? '') === (entry.note?.trim() ?? '')
	)
}

/** A saved transaction; its category may have been deleted. */
export type MoneyLineTransaction = Omit<MoneyLineEntry, 'categoryId'> & {
	categoryId: string | null
}

/**
 * The shortest line `readMoneyLine` reads back as `entry`, to edit it in the
 * command bar: "12.50 groceries cash yesterday weekly shop". A category or
 * account that no longer exists is left out, for the user to type again.
 */
export function writeMoneyLine<
	Category extends MoneyLineCategory,
	Account extends MoneyLineAccount,
>(
	entry: MoneyLineTransaction,
	context: MoneyLineContext<Category, Account>,
): string {
	const category = context.categories.find((c) => c.id === entry.categoryId)
	const account = context.accounts.find((a) => a.id === entry.accountId)
	const amount = formatMinorAsAmount(entry.amountMinor).replace(/\.00$/, '')

	const write = (explicit: Explicit) =>
		[
			`${explicit.kind ? SIGNS[entry.kind] : ''}${amount}`,
			category && words(category.name).join(' '),
			account && (explicit.account || !account.isDefault)
				? words(account.name).join(' ')
				: undefined,
			dayWord(entry.occurredOn, context.today, explicit.day),
			entry.note?.trim(),
		]
			.filter(Boolean)
			.join(' ')

	const lines = EXPLICIT.map(write)
	return (
		lines.find((line) =>
			sameEntry(readMoneyLine(line, context).entry, entry),
		) ??
		lines[0] ??
		''
	)
}
