import type { Locator, Page } from '@playwright/test'
import { COMMAND_TEST_IDS as T } from '@/features/home-bank/layouts/command/test-ids'
import { HomeBankPage } from '../../home-bank-page'

type Part = 'kind' | 'amount' | 'category' | 'account' | 'day' | 'note'
type TileKind = 'out' | 'in' | 'net'

export class CommandLocators extends HomeBankPage {
	readonly layout: Locator
	readonly bar: Locator
	readonly input: Locator
	readonly submit: Locator
	readonly editingTag: Locator
	readonly cancelEdit: Locator
	readonly deleteEditing: Locator
	readonly saveError: Locator
	readonly examples: Locator
	readonly preview: Locator
	readonly suggestions: Locator
	readonly commandMonth: Locator
	readonly commandPreviousMonth: Locator
	readonly ledger: Locator
	readonly ledgerEmpty: Locator
	readonly commandAccounts: Locator
	readonly commandAddAccount: Locator
	readonly cheatSheet: Locator
	readonly toasts: Locator
	readonly undoButton: Locator

	constructor(page: Page) {
		super(page)
		this.layout = page.getByTestId(T.layout)
		this.bar = page.getByTestId(T.bar)
		this.input = page.getByTestId(T.input)
		this.submit = page.getByTestId(T.submit)
		this.editingTag = page.getByTestId(T.editing)
		this.cancelEdit = page.getByTestId(T.cancelEdit)
		this.deleteEditing = page.getByTestId(T.deleteEditing)
		this.saveError = page.getByTestId(T.saveError)
		this.examples = page.getByTestId(T.examples)
		this.preview = page.getByTestId(T.preview)
		this.suggestions = page.getByTestId(T.suggestions)
		this.commandMonth = page.getByTestId(T.month)
		this.commandPreviousMonth = page.getByTestId(T.previousMonth)
		this.ledger = page.getByTestId(T.ledger)
		this.ledgerEmpty = page.getByTestId(T.ledgerEmpty)
		this.commandAccounts = page.getByTestId(T.accounts)
		this.commandAddAccount = page.getByTestId(T.addAccount)
		this.cheatSheet = page.getByTestId(T.cheatSheet)
		this.toasts = page.locator('[data-sonner-toast]')
		this.undoButton = this.toasts.getByRole('button', { name: 'Undo' })
	}

	example(line: string) {
		return this.page.getByTestId(T.example(line))
	}

	chip(part: Part) {
		return this.preview.getByTestId(T.chip(part))
	}

	suggestion(id: string) {
		return this.page.getByTestId(T.suggestion(id))
	}

	total(kind: TileKind, currency: string) {
		return this.page.getByTestId(T.total(kind, currency))
	}

	row(id: string) {
		return this.page.getByTestId(T.row(id))
	}

	rowEdit(id: string) {
		return this.row(id).getByTestId(T.rowEdit)
	}

	rowDelete(id: string) {
		return this.row(id).getByTestId(T.rowDelete)
	}

	rowAmount(id: string) {
		return this.row(id).getByTestId(T.rowAmount)
	}

	rowTelegram(id: string) {
		return this.row(id).getByTestId(T.rowTelegram)
	}

	commandAccount(id: string) {
		return this.page.getByTestId(T.account(id))
	}

	commandAccountMenu(id: string) {
		return this.commandAccount(id).getByTestId(T.accountMenu)
	}

	get commandAccountRename() {
		return this.page.getByTestId(T.accountRename)
	}
}
