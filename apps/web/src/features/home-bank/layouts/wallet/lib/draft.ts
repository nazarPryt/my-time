import {
	BANK_TRANSACTION_NOTE_MAX,
	type BankAccount,
	type BankTransaction,
	type BankTransactionKind,
	type CreateBankTransactionRequest,
} from '@my-time/contracts'
import { amountText, amountToMinor } from './amount-input'

/** What the add drawer holds while the user fills it in. */
export interface Draft {
	kind: BankTransactionKind
	/** As typed: "12", "12.", "12.5". */
	amount: string
	categoryId: string | null
	accountId: string
	/** "2026-11-26" */
	day: string
	note: string
}

/** Adding opens on a kind; editing opens on the transaction. */
export type DrawerTarget =
	| { kind: BankTransactionKind }
	| { transaction: BankTransaction }

/** An edit starts from the transaction; an add from `accountId` (the selected card) or the default account, dated today. */
export function initialDraft(
	target: DrawerTarget,
	accounts: readonly BankAccount[],
	accountId: string | null,
	today: string,
): Draft {
	if ('transaction' in target) {
		const t = target.transaction
		return {
			kind: t.kind,
			amount: amountText(t.amountMinor),
			categoryId: t.categoryId,
			accountId: t.accountId,
			day: t.occurredOn,
			note: t.note ?? '',
		}
	}
	const account =
		accounts.find((a) => a.id === accountId) ??
		accounts.find((a) => a.isDefault) ??
		accounts[0]
	return {
		kind: target.kind,
		amount: '',
		categoryId: null,
		accountId: account?.id ?? '',
		day: today,
		note: '',
	}
}

export type DraftCheck =
	| { body: CreateBankTransactionRequest; problem: null }
	| { body: null; problem: string }

function problem(message: string): DraftCheck {
	return { body: null, problem: message }
}

/** The request to save, or what to fix first. */
export function checkDraft(draft: Draft): DraftCheck {
	const amountMinor = amountToMinor(draft.amount)
	if (amountMinor === null) return problem('Enter an amount')
	if (!draft.categoryId) return problem('Pick a category')
	const note = draft.note.trim()
	if (note.length > BANK_TRANSACTION_NOTE_MAX)
		return problem(
			`Use at most ${BANK_TRANSACTION_NOTE_MAX} characters in the note`,
		)
	return {
		body: {
			kind: draft.kind,
			amountMinor,
			categoryId: draft.categoryId,
			accountId: draft.accountId,
			occurredOn: draft.day,
			note: note || null,
		},
		problem: null,
	}
}
