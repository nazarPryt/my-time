import type { BankTransactionKind } from '@my-time/contracts'

// One word each, so a Telegram command like `/out 12 groceries` can name them.
export const STARTER_CATEGORIES: { name: string; kind: BankTransactionKind }[] =
	[
		{ name: 'Salary', kind: 'income' },
		{ name: 'Bonus', kind: 'income' },
		{ name: 'Gifts', kind: 'income' },
		{ name: 'Other', kind: 'income' },
		{ name: 'Groceries', kind: 'expense' },
		{ name: 'Restaurants', kind: 'expense' },
		{ name: 'Transport', kind: 'expense' },
		{ name: 'Rent', kind: 'expense' },
		{ name: 'Utilities', kind: 'expense' },
		{ name: 'Health', kind: 'expense' },
		{ name: 'Shopping', kind: 'expense' },
		{ name: 'Entertainment', kind: 'expense' },
		{ name: 'Other', kind: 'expense' },
	]
