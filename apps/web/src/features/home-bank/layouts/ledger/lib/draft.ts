import {
	BANK_TRANSACTION_NOTE_MAX,
	type BankAccount,
	type BankTransaction,
	type BankTransactionKind,
	type CreateBankTransactionRequest,
	formatMinorAsAmount,
	parseAmountToMinor,
} from '@my-time/contracts'

/** What the composer holds: a new entry, or the transaction being edited. */
export interface Draft {
	kind: BankTransactionKind
	/** As typed, like "12,5". */
	amount: string
	categoryId: string | null
	accountId: string
	/** "2026-11-26" */
	day: string
	note: string
	/** The transaction being edited; null for a new entry. */
	editing: BankTransaction | null
}

export interface DraftErrors {
	amount?: string
	category?: string
	note?: string
}

export type DraftCheck =
	| { body: CreateBankTransactionRequest; errors: null }
	| { body: null; errors: DraftErrors }

export const DRAFT_ERRORS = {
	amount: 'Enter an amount above 0, like 12.50',
	category: 'Pick a category',
	note: `Use at most ${BANK_TRANSACTION_NOTE_MAX} characters`,
} as const

/** The default account, or the first one when none is marked. */
export function defaultAccountId(accounts: readonly BankAccount[]): string {
	return (accounts.find((a) => a.isDefault) ?? accounts[0])?.id ?? ''
}

/** An empty entry on the default account, dated `today`. */
export function newDraft(
	accounts: readonly BankAccount[],
	today: string,
	kind: BankTransactionKind = 'expense',
): Draft {
	return {
		kind,
		amount: '',
		categoryId: null,
		accountId: defaultAccountId(accounts),
		day: today,
		note: '',
		editing: null,
	}
}

/** The composer filled with `transaction`, to change it. */
export function editDraft(transaction: BankTransaction): Draft {
	return {
		kind: transaction.kind,
		amount: formatMinorAsAmount(transaction.amountMinor),
		categoryId: transaction.categoryId,
		accountId: transaction.accountId,
		day: transaction.occurredOn,
		note: transaction.note ?? '',
		editing: transaction,
	}
}

/** After an add, the next entry keeps the kind, account and day. */
export function nextDraft(draft: Draft): Draft {
	return { ...draft, amount: '', categoryId: null, note: '', editing: null }
}

/** A category belongs to one kind, so switching kind drops the chosen one. */
export function withKind(draft: Draft, kind: BankTransactionKind): Draft {
	if (draft.kind === kind) return draft
	return { ...draft, kind, categoryId: null }
}

/** The request to send, or what to fix first. */
export function checkDraft(draft: Draft): DraftCheck {
	const amountMinor = parseAmountToMinor(draft.amount) ?? 0
	const note = draft.note.trim()
	const errors: DraftErrors = {}
	if (amountMinor <= 0) errors.amount = DRAFT_ERRORS.amount
	if (!draft.categoryId) errors.category = DRAFT_ERRORS.category
	if (note.length > BANK_TRANSACTION_NOTE_MAX) errors.note = DRAFT_ERRORS.note
	if (Object.keys(errors).length > 0) return { body: null, errors }

	return {
		body: {
			kind: draft.kind,
			amountMinor,
			categoryId: draft.categoryId,
			accountId: draft.accountId,
			occurredOn: draft.day,
			note: note || null,
		},
		errors: null,
	}
}
