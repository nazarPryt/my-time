import type { AmountKey } from './lib/amount-input'

const KEY_NAMES: Record<string, string> = { '.': 'dot' }

export const WALLET_TEST_IDS = {
	root: 'home-bank-wallet',

	rail: 'home-bank-wallet-rail',
	allAccounts: 'home-bank-wallet-all-accounts',
	allAccountsTotal: 'home-bank-wallet-all-accounts-total',
	card: (accountId: string) => `home-bank-wallet-card-${accountId}`,
	cardBalance: 'home-bank-wallet-card-balance',
	newAccountCard: 'home-bank-wallet-new-account-card',

	addExpense: 'home-bank-wallet-add-expense',
	addIncome: 'home-bank-wallet-add-income',
	monthChip: (month: string) => `home-bank-wallet-month-${month}`,

	feed: 'home-bank-wallet-feed',
	feedTitle: 'home-bank-wallet-feed-title',
	feedFlow: 'home-bank-wallet-feed-flow',
	feedEmpty: 'home-bank-wallet-feed-empty',
	feedAdd: 'home-bank-wallet-feed-add',
	day: 'home-bank-wallet-day',
	dayLabel: 'home-bank-wallet-day-label',
	dayTotal: 'home-bank-wallet-day-total',
	row: (transactionId: string) => `home-bank-wallet-row-${transactionId}`,
	rowTitle: 'home-bank-wallet-row-title',
	rowDetails: 'home-bank-wallet-row-details',
	rowAmount: 'home-bank-wallet-row-amount',

	panel: 'home-bank-wallet-panel',
	panelTitle: 'home-bank-wallet-panel-title',
	panelBig: 'home-bank-wallet-panel-big',
	panelIn: 'home-bank-wallet-panel-in',
	panelOut: 'home-bank-wallet-panel-out',
	panelCurrency: (currency: string) =>
		`home-bank-wallet-panel-currency-${currency}`,
	topCategory: 'home-bank-wallet-top-category',
	rename: 'home-bank-wallet-rename',
	deleteAccount: 'home-bank-wallet-delete-account',
	deleteNote: 'home-bank-wallet-delete-note',
	deleteError: 'home-bank-wallet-delete-error',
	newAccount: 'home-bank-wallet-new-account',

	drawer: 'home-bank-wallet-drawer',
	kind: (kind: string) => `home-bank-wallet-kind-${kind}`,
	amount: 'home-bank-wallet-amount',
	keypad: 'home-bank-wallet-keypad',
	key: (key: AmountKey) => `home-bank-wallet-key-${KEY_NAMES[key] ?? key}`,
	account: (accountId: string) => `home-bank-wallet-account-${accountId}`,
	category: (categoryId: string) => `home-bank-wallet-category-${categoryId}`,
	newCategory: 'home-bank-wallet-new-category',
	today: 'home-bank-wallet-today',
	yesterday: 'home-bank-wallet-yesterday',
	pickDate: 'home-bank-wallet-pick-date',
	date: 'home-bank-wallet-date',
	note: 'home-bank-wallet-note',
	problem: 'home-bank-wallet-problem',
	save: 'home-bank-wallet-save',
	deleteTransaction: 'home-bank-wallet-delete-transaction',
	close: 'home-bank-wallet-close',
} as const
