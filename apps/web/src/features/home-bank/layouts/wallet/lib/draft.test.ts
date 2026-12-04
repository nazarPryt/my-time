import { describe, expect, test } from 'bun:test'
import type { BankAccount, BankTransaction } from '@my-time/contracts'
import { checkDraft, type Draft, initialDraft } from './draft'

const base = {
	currency: 'EUR',
	openingBalanceMinor: 0,
	balanceMinor: 0,
	createdAt: '2026-11-01T09:00:00.000Z',
} as const
const CARD: BankAccount = {
	...base,
	id: 'card',
	name: 'Main card',
	isDefault: true,
}
const CASH: BankAccount = {
	...base,
	id: 'cash',
	name: 'Cash',
	isDefault: false,
}

const DRAFT: Draft = {
	kind: 'expense',
	amount: '12.5',
	categoryId: 'food',
	accountId: 'card',
	day: '2026-11-26',
	note: '  weekly shop ',
}

describe('initialDraft', () => {
	test('an add preselects the chosen card, else the default account', () => {
		expect(
			initialDraft({ kind: 'income' }, [CASH, CARD], 'cash', '2026-11-26'),
		).toEqual({
			kind: 'income',
			amount: '',
			categoryId: null,
			accountId: 'cash',
			day: '2026-11-26',
			note: '',
		})
		expect(
			initialDraft({ kind: 'expense' }, [CASH, CARD], null, '2026-11-26')
				.accountId,
		).toBe('card')
	})

	test('an edit starts from the transaction', () => {
		const transaction: BankTransaction = {
			id: 't1',
			accountId: 'cash',
			categoryId: 'food',
			kind: 'expense',
			amountMinor: 1_200,
			occurredOn: '2026-11-20',
			note: null,
			source: 'telegram',
			subscriptionId: null,
			createdAt: '2026-11-20T09:00:00.000Z',
		}
		expect(
			initialDraft({ transaction }, [CARD, CASH], 'card', '2026-11-26'),
		).toEqual({
			kind: 'expense',
			amount: '12',
			categoryId: 'food',
			accountId: 'cash',
			day: '2026-11-20',
			note: '',
		})
	})
})

describe('checkDraft', () => {
	test('builds the request with a trimmed note', () => {
		expect(checkDraft(DRAFT)).toEqual({
			body: {
				kind: 'expense',
				amountMinor: 1_250,
				categoryId: 'food',
				accountId: 'card',
				occurredOn: '2026-11-26',
				note: 'weekly shop',
			},
			problem: null,
		})
		expect(checkDraft({ ...DRAFT, note: '   ' }).body?.note).toBeNull()
	})

	test('asks for an amount, then a category', () => {
		expect(checkDraft({ ...DRAFT, amount: '0.' }).problem).toBe(
			'Enter an amount',
		)
		expect(checkDraft({ ...DRAFT, categoryId: null }).problem).toBe(
			'Pick a category',
		)
	})

	test('refuses a note that is too long', () => {
		expect(checkDraft({ ...DRAFT, note: 'x'.repeat(201) }).problem).toBe(
			'Use at most 200 characters in the note',
		)
	})
})
