import { describe, expect, it } from 'bun:test'
import type { BankTransactionKind } from './categories'
import { parseMoneyCommand } from './money-command'
import {
	type MoneyLineContext,
	type MoneyLineTransaction,
	readMoneyLine,
	writeMoneyLine,
} from './money-line'

type Category = { id: string; name: string; kind: BankTransactionKind }
type Account = { id: string; name: string; isDefault: boolean }

const CATEGORIES: Category[] = [
	{ id: 'salary', name: 'Salary', kind: 'income' },
	{ id: 'other-in', name: 'Other', kind: 'income' },
	{ id: 'groceries', name: 'Groceries', kind: 'expense' },
	{ id: 'restaurants', name: 'Restaurants', kind: 'expense' },
	{ id: 'rent', name: 'Rent', kind: 'expense' },
	{ id: 'eating', name: 'Eating', kind: 'expense' },
	{ id: 'eating-out', name: 'Eating out', kind: 'expense' },
	{ id: 'other-out', name: 'Other', kind: 'expense' },
]
const ACCOUNTS: Account[] = [
	{ id: 'card', name: 'Main card', isDefault: true },
	{ id: 'cash', name: 'Cash', isDefault: false },
	{ id: 'savings', name: 'Savings', isDefault: false },
	{ id: 'mono', name: 'Monobank', isDefault: false },
	{ id: 'out-card', name: 'Out card', isDefault: false },
]
// A Thursday.
const TODAY = '2026-11-26'

const CONTEXT: MoneyLineContext<Category, Account> = {
	categories: CATEGORIES,
	accounts: ACCOUNTS,
	today: TODAY,
}

const read = (text: string, context = CONTEXT) => readMoneyLine(text, context)

describe('readMoneyLine', () => {
	it('reads nothing typed as empty', () => {
		const line = read('   ')
		expect(line.empty).toBe(true)
		expect(line.amount).toEqual({ status: 'missing' })
		expect(line.category).toEqual({ status: 'missing' })
		expect(line.account).toEqual({ account: ACCOUNTS[0], typed: false })
		expect(line.day).toEqual({ status: 'ok', date: TODAY, typed: false })
		expect(line.entry).toBeNull()
	})

	it('saves an expense from the default account, today', () => {
		expect(read('12.50 groceries').entry).toEqual({
			kind: 'expense',
			amountMinor: 1250,
			categoryId: 'groceries',
			accountId: 'card',
			occurredOn: TODAY,
			note: null,
		})
	})

	it('reads every part of a full line', () => {
		const line = read('12.50 resta cash yesterday pizza with Ivan')
		expect(line.kind).toEqual({ kind: 'expense', from: 'category' })
		expect(line.category).toMatchObject({
			status: 'found',
			category: { id: 'restaurants' },
			complete: false,
			span: { start: 6, end: 11 },
		})
		expect(line.account).toEqual({ account: ACCOUNTS[1], typed: true })
		expect(line.day).toEqual({
			status: 'ok',
			date: '2026-11-25',
			typed: true,
		})
		expect(line.note).toBe('pizza with Ivan')
		expect(line.entry).toEqual({
			kind: 'expense',
			amountMinor: 1250,
			categoryId: 'restaurants',
			accountId: 'cash',
			occurredOn: '2026-11-25',
			note: 'pizza with Ivan',
		})
	})

	describe('kind', () => {
		it.each<[string, BankTransactionKind]>([
			['in 5 salary', 'income'],
			['/in 5 salary', 'income'],
			['+ 5 salary', 'income'],
			['+5 salary', 'income'],
			['IN 5 salary', 'income'],
			['out 5 rent', 'expense'],
			['/out 5 rent', 'expense'],
			['- 5 rent', 'expense'],
			['-5 rent', 'expense'],
		])('%p is typed as %p', (text, kind) => {
			expect(read(text).kind).toEqual({ kind, from: 'typed' })
			expect(read(text).entry?.kind).toBe(kind)
		})

		it('comes from the category when none is typed', () => {
			expect(read('2450 salary').kind).toEqual({
				kind: 'income',
				from: 'category',
			})
			expect(read('2450 salary').entry?.categoryId).toBe('salary')
		})

		it('is an expense for a name both kinds have, unless typed', () => {
			expect(read('5 other').entry).toMatchObject({
				kind: 'expense',
				categoryId: 'other-out',
			})
			expect(read('+5 other').entry).toMatchObject({
				kind: 'income',
				categoryId: 'other-in',
			})
			expect(read('5 oth').entry?.categoryId).toBe('other-out')
		})

		it('is an expense by default while no category is read', () => {
			expect(read('12').kind).toEqual({ kind: 'expense', from: 'default' })
		})

		it('limits the categories to the typed kind', () => {
			expect(read('+5 groceries').category).toMatchObject({
				status: 'unknown',
				query: 'groceries',
			})
			expect(read('out 5 salary').entry).toBeNull()
		})

		it('reads a lone kind word with no amount yet', () => {
			const line = read('/in')
			expect(line.kind).toEqual({ kind: 'income', from: 'typed' })
			expect(line.amount).toEqual({ status: 'missing' })
			expect(line.empty).toBe(false)
		})
	})

	describe('amount', () => {
		it.each([
			['12', 1200],
			['12,5', 1250],
			['0.01', 1],
			['12.', 1200],
			['12,', 1200],
		])('reads %p as %p cents', (text, minor) => {
			expect(read(text).amount).toEqual({ status: 'ok', minor })
		})

		it.each([
			['abc'],
			['0'],
			['12..'],
			['1.234'],
			['.'],
			['99999999999'],
		])('rejects %p', (text) => {
			expect(read(`${text} groceries`).amount).toEqual({
				status: 'invalid',
				text,
			})
		})

		it('rejects a sign after a kind word', () => {
			expect(read('in -5 salary').amount).toEqual({
				status: 'invalid',
				text: '-5',
			})
		})

		it('stops reading after a bad amount', () => {
			const line = read('groceries 12 cash')
			expect(line.amount.status).toBe('invalid')
			expect(line.category).toEqual({ status: 'missing' })
			expect(line.account.typed).toBe(false)
			expect(line.entry).toBeNull()
		})
	})

	describe('category', () => {
		it('matches the first letters of one category', () => {
			expect(read('45 groc').category).toMatchObject({
				status: 'found',
				category: { id: 'groceries' },
				complete: false,
			})
		})

		it('lists every category those letters start', () => {
			expect(read('5 r').category).toEqual({
				status: 'partial',
				query: 'r',
				span: { start: 2, end: 3 },
				options: [CATEGORIES[3], CATEGORIES[4]],
			})
			expect(read('5 eati').category).toMatchObject({
				status: 'partial',
				options: [{ id: 'eating' }, { id: 'eating-out' }],
			})
			expect(read('5 r').entry).toBeNull()
		})

		it('offers both kinds while none is typed, expenses first', () => {
			expect(read('5 o').category).toMatchObject({
				status: 'found',
				category: { id: 'other-out' },
			})
			const line = read('5 s')
			expect(line.category).toMatchObject({
				status: 'found',
				category: { id: 'salary' },
			})
			expect(line.kind).toEqual({ kind: 'income', from: 'category' })
		})

		it('says when nothing starts with the letters', () => {
			expect(read('5 xyz cash').category).toEqual({
				status: 'unknown',
				query: 'xyz',
				span: { start: 2, end: 5 },
			})
			expect(read('5 xyz cash').account.typed).toBe(true)
		})

		it('marks a whole name as complete, with its span', () => {
			expect(read('5 Eating  out').category).toEqual({
				status: 'found',
				category: CATEGORIES[6],
				span: { start: 2, end: 13 },
				complete: true,
			})
		})

		it('picks the name that leaves an account, like the bot', () => {
			expect(read('5 eating out card').entry).toMatchObject({
				categoryId: 'eating',
				accountId: 'out-card',
			})
			expect(read('5 eating out card lunch').entry).toMatchObject({
				categoryId: 'eating',
				accountId: 'out-card',
				note: 'lunch',
			})
			expect(read('5 eating out yesterday').entry).toMatchObject({
				categoryId: 'eating-out',
				occurredOn: '2026-11-25',
			})
		})
	})

	describe('account', () => {
		it('matches a whole name, any case and spacing', () => {
			expect(read('5 rent MAIN   card').account).toEqual({
				account: ACCOUNTS[0],
				typed: true,
			})
		})

		it('matches the first three or more letters of one account', () => {
			expect(read('5 rent sav').entry?.accountId).toBe('savings')
			expect(read('5 rent mono').entry?.accountId).toBe('mono')
			expect(read('5 rent ca').entry).toMatchObject({
				accountId: 'card',
				note: 'ca',
			})
		})

		it('lets a weekday win over an account’s first letters', () => {
			expect(read('5 rent mon').entry).toMatchObject({
				accountId: 'card',
				occurredOn: '2026-11-23',
			})
		})

		it('never reads a word inside the note as the account', () => {
			expect(read('5 rent dinner cash').entry).toMatchObject({
				accountId: 'card',
				note: 'dinner cash',
			})
		})

		it('comes after the day too', () => {
			expect(read('5 rent yesterday cash').entry).toMatchObject({
				accountId: 'cash',
				occurredOn: '2026-11-25',
			})
		})

		it('falls back to the first account when none is the default', () => {
			const accounts = ACCOUNTS.map((a) => ({ ...a, isDefault: false }))
			expect(read('5 rent', { ...CONTEXT, accounts }).entry?.accountId).toBe(
				'card',
			)
		})

		it('is missing without accounts', () => {
			const line = read('5 rent', { ...CONTEXT, accounts: [] })
			expect(line.account).toEqual({ account: null, typed: false })
			expect(line.entry).toBeNull()
		})
	})

	describe('day', () => {
		it.each([
			['today', TODAY],
			['yesterday', '2026-11-25'],
			['Yesterday', '2026-11-25'],
			['thu', TODAY],
			['thursday', TODAY],
			['wed', '2026-11-25'],
			['fri', '2026-11-20'],
			['sunday', '2026-11-22'],
			['tues', '2026-11-24'],
			['24/11', '2026-11-24'],
			['1/12', '2026-12-01'],
			['3/5', '2026-05-03'],
			['2/1/2025', '2025-01-02'],
		])('reads %p as %p', (word, date) => {
			expect(read(`5 rent ${word}`).day).toEqual({
				status: 'ok',
				date,
				typed: true,
			})
		})

		it('takes the latest d/m at most a month ahead', () => {
			expect(read('5 rent 20/12').entry?.occurredOn).toBe('2026-12-20')
			expect(read('5 rent 28/12').entry?.occurredOn).toBe('2025-12-28')
			const january = { ...CONTEXT, today: '2027-01-03' }
			expect(read('5 rent 30/12', january).entry?.occurredOn).toBe('2026-12-30')
			expect(read('5 rent 4/1', january).entry?.occurredOn).toBe('2027-01-04')
		})

		it('rejects a d/m that is no day', () => {
			const line = read('5 rent 31/2')
			expect(line.day).toEqual({ status: 'invalid', text: '31/2' })
			expect(line.entry).toBeNull()
		})

		it('reads a day word only before the note', () => {
			expect(read('5 rent dinner today').entry).toMatchObject({
				occurredOn: TODAY,
				note: 'dinner today',
			})
			expect(read('5 rent today today').entry).toMatchObject({
				occurredOn: TODAY,
				note: 'today',
			})
		})
	})

	describe('note', () => {
		it('keeps the note as typed', () => {
			expect(read('5 rent  December   Rent ').note).toBe('December   Rent')
		})

		it('rejects a note over 200 characters', () => {
			const line = read(`5 rent ${'x'.repeat(201)}`)
			expect(line.noteTooLong).toBe(true)
			expect(line.entry).toBeNull()
			expect(read(`5 rent ${'x'.repeat(200)}`).entry).not.toBeNull()
		})
	})
})

describe('readMoneyLine reads what the bot accepts the same way', () => {
	const BOT_LINES: [string, BankTransactionKind][] = [
		['12.50 groceries', 'expense'],
		['8,5 EATING OUT main card', 'expense'],
		['3 eating cash', 'expense'],
		['  5   eating   out   main   card ', 'expense'],
		['5 eating out card', 'expense'],
		['5 groceries out card', 'expense'],
		['2100 salary savings', 'income'],
		['7 other', 'income'],
		['7 other', 'expense'],
	]

	it.each(BOT_LINES)('/%s %p', (text, kind) => {
		const categories = CATEGORIES.filter((c) => c.kind === kind)
		const bot = parseMoneyCommand(text, categories, ACCOUNTS)
		if (!bot.ok) throw new Error(`the bot rejects ${text}`)
		const command = kind === 'income' ? '/in' : '/out'
		expect(read(`${command} ${text}`).entry).toEqual({
			kind,
			amountMinor: bot.amountMinor,
			categoryId: bot.categoryId,
			accountId: bot.accountId,
			occurredOn: TODAY,
			note: null,
		})
	})
})

describe('writeMoneyLine', () => {
	const entry = (
		fields: Partial<MoneyLineTransaction>,
	): MoneyLineTransaction => ({
		kind: 'expense',
		amountMinor: 1250,
		categoryId: 'groceries',
		accountId: 'card',
		occurredOn: TODAY,
		note: null,
		...fields,
	})

	it.each<[Partial<MoneyLineTransaction>, string]>([
		[{}, '12.50 groceries'],
		[{ amountMinor: 1200 }, '12 groceries'],
		[{ accountId: 'cash' }, '12.50 groceries cash'],
		[{ occurredOn: '2026-11-25' }, '12.50 groceries yesterday'],
		[{ occurredOn: '2026-11-03' }, '12.50 groceries 3/11'],
		[{ occurredOn: '2025-11-03' }, '12.50 groceries 3/11/2025'],
		[{ note: 'weekly shop' }, '12.50 groceries weekly shop'],
		[
			{ kind: 'income', categoryId: 'salary', amountMinor: 245_000 },
			'2450 salary',
		],
		[{ kind: 'income', categoryId: 'other-in' }, '+12.50 other'],
		[{ categoryId: 'other-out' }, '12.50 other'],
		[{ categoryId: 'eating-out' }, '12.50 eating out'],
		[{ note: 'cash back' }, '12.50 groceries main card cash back'],
		[{ note: 'today special' }, '12.50 groceries today today special'],
		[
			{ categoryId: 'eating', note: 'out with Ann' },
			'12.50 eating main card out with Ann',
		],
	])('writes %p as %p', (fields, line) => {
		const written = writeMoneyLine(entry(fields), CONTEXT)
		expect(written).toBe(line)
		const { note, ...rest } = entry(fields)
		expect(read(written).entry).toEqual({ ...rest, note: note ?? null })
	})

	it('leaves out a deleted category, for the user to type again', () => {
		expect(writeMoneyLine(entry({ categoryId: null }), CONTEXT)).toBe('12.50')
		expect(writeMoneyLine(entry({ categoryId: 'gone' }), CONTEXT)).toBe('12.50')
	})
})
