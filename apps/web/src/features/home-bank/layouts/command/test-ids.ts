const P = 'home-bank-command'

export const COMMAND_TEST_IDS = {
	layout: `${P}-layout`,

	bar: `${P}-bar`,
	input: `${P}-input`,
	submit: `${P}-submit`,
	editing: `${P}-editing`,
	cancelEdit: `${P}-cancel-edit`,
	deleteEditing: `${P}-delete-editing`,
	saveError: `${P}-save-error`,
	examples: `${P}-examples`,
	example: (line: string) => `${P}-example-${line}`,
	preview: `${P}-preview`,
	chip: (part: string) => `${P}-chip-${part}`,
	suggestions: `${P}-suggestions`,
	suggestion: (id: string) => `${P}-suggestion-${id}`,

	tiles: `${P}-tiles`,
	month: `${P}-month`,
	previousMonth: `${P}-previous-month`,
	nextMonth: `${P}-next-month`,
	tile: (kind: 'out' | 'in' | 'net') => `${P}-tile-${kind}`,
	total: (kind: 'out' | 'in' | 'net', currency: string) =>
		`${P}-total-${kind}-${currency}`,
	monthLoading: `${P}-month-loading`,

	ledger: `${P}-ledger`,
	ledgerEmpty: `${P}-ledger-empty`,
	row: (id: string) => `${P}-row-${id}`,
	rowEdit: `${P}-row-edit`,
	rowDelete: `${P}-row-delete`,
	rowAmount: `${P}-row-amount`,
	rowTelegram: `${P}-row-telegram`,

	accounts: `${P}-accounts`,
	account: (id: string) => `${P}-account-${id}`,
	accountBalance: `${P}-account-balance`,
	accountMenu: `${P}-account-menu`,
	accountRename: `${P}-account-rename`,
	accountDelete: `${P}-account-delete`,
	addAccount: `${P}-add-account`,
	accountsError: `${P}-accounts-error`,

	cheatSheet: `${P}-cheat-sheet`,
} as const
