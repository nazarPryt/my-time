import { describe, expect, test } from 'bun:test'
import type { BankAccount, BankTransaction } from '@my-time/contracts'
import {
	checkDraft,
	DRAFT_ERRORS,
	type Draft,
	defaultAccountId,
	editDraft,
	newDraft,
	nextDraft,
	withKind,
} from './draft'

const account = (id: string, isDefault: boolean): BankAccount => ({
	id,
	name: id,
	currency: 'EUR',
	openingBalanceMinor: 0,
	balanceMinor: 0,
	isDefault,
	createdAt: '2026-11-01T09:00:00.000Z',
})

const CARD = account('card', false)
const CASH = account('cash', true)

const SHOP: BankTransaction = {
	id: 'tx-1',
	accountId: 'card',
	categoryId: 'groceries',
	kind: 'expense',
	amountMinor: 1_250,
	occurredOn: '2026-11-24',
	note: 'weekly shop',
	source: 'web',
	createdAt: '2026-11-24T18:00:00.000Z',
}

const filled: Draft = {
	kind: 'income',
	amount: '12,5',
	categoryId: 'salary',
	accountId: 'cash',
	day: '2026-11-20',
	note: ' bonus ',
	editing: null,
}

describe('defaultAccountId', () => {
	test('is the default account, or the first one', () => {
		expect(defaultAccountId([CARD, CASH])).toBe('cash')
		expect(defaultAccountId([CARD])).toBe('card')
		expect(defaultAccountId([])).toBe('')
	})
})

describe('newDraft', () => {
	test('starts an empty expense on the default account, today', () => {
		expect(newDraft([CARD, CASH], '2026-11-26')).toEqual({
			kind: 'expense',
			amount: '',
			categoryId: null,
			accountId: 'cash',
			day: '2026-11-26',
			note: '',
			editing: null,
		})
	})

	test('can start as income', () => {
		expect(newDraft([CARD], '2026-11-26', 'income').kind).toBe('income')
	})
})

describe('editDraft', () => {
	test('loads every field of the transaction', () => {
		expect(editDraft(SHOP)).toEqual({
			kind: 'expense',
			amount: '12.50',
			categoryId: 'groceries',
			accountId: 'card',
			day: '2026-11-24',
			note: 'weekly shop',
			editing: SHOP,
		})
	})

	test('a missing note becomes an empty field', () => {
		expect(editDraft({ ...SHOP, note: null }).note).toBe('')
	})
})

describe('nextDraft', () => {
	test('keeps kind, account and day; clears the rest', () => {
		expect(nextDraft({ ...filled, editing: SHOP })).toEqual({
			kind: 'income',
			amount: '',
			categoryId: null,
			accountId: 'cash',
			day: '2026-11-20',
			note: '',
			editing: null,
		})
	})
})

describe('withKind', () => {
	test('drops the category when the kind changes', () => {
		expect(withKind(filled, 'expense')).toMatchObject({
			kind: 'expense',
			categoryId: null,
			amount: '12,5',
		})
	})

	test('keeps everything when the kind is the same', () => {
		expect(withKind(filled, 'income')).toBe(filled)
	})
})

describe('checkDraft', () => {
	test('builds the request from a complete draft', () => {
		expect(checkDraft(filled)).toEqual({
			body: {
				kind: 'income',
				amountMinor: 1_250,
				categoryId: 'salary',
				accountId: 'cash',
				occurredOn: '2026-11-20',
				note: 'bonus',
			},
			errors: null,
		})
	})

	test('sends an empty note as null', () => {
		expect(checkDraft({ ...filled, note: '   ' }).body?.note).toBeNull()
	})

	test('asks for an amount above 0 and a category', () => {
		for (const amount of ['', '0', '-3', 'abc', '1.234']) {
			expect(checkDraft({ ...filled, amount, categoryId: null })).toEqual({
				body: null,
				errors: {
					amount: DRAFT_ERRORS.amount,
					category: DRAFT_ERRORS.category,
				},
			})
		}
	})

	test('refuses a note that is too long', () => {
		expect(checkDraft({ ...filled, note: 'x'.repeat(201) }).errors).toEqual({
			note: DRAFT_ERRORS.note,
		})
	})
})
