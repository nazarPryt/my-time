import type { CreateBankTransactionRequest } from '@my-time/contracts'
import { addMilliseconds, isAfter } from 'date-fns'
import { TELEGRAM_DRAFT_TTL_MS } from '../constants'

export type MoneyCommand = 'in' | 'out'

export type TransactionDraft = {
	userId: string
	chatId: string
	command: MoneyCommand
	input: CreateBankTransactionRequest
	telegramMessageId: string
}

/** `saving` and `done` stay remembered, so a double tap on ✅ doesn't read as an expired draft. */
type DraftState = 'pending' | 'saving' | 'done'

type StoredDraft = {
	draft: TransactionDraft
	state: DraftState
	expiresAt: Date
}

export type ClaimResult =
	| { status: 'claimed'; draft: TransactionDraft }
	| { status: 'busy' }
	| { status: 'finished' }
	| { status: 'missing' }

// In memory: the API runs as one container, and a restart only loses unconfirmed drafts.
const drafts = new Map<string, StoredDraft>()

function dropExpired(now: Date) {
	for (const [id, stored] of drafts)
		if (!isAfter(stored.expiresAt, now)) drafts.delete(id)
}

function expiryFrom(now: Date) {
	return addMilliseconds(now, TELEGRAM_DRAFT_TTL_MS)
}

export function saveDraft(draft: TransactionDraft): string {
	const now = new Date()
	dropExpired(now)
	const id = crypto.randomUUID()
	drafts.set(id, { draft, state: 'pending', expiresAt: expiryFrom(now) })
	return id
}

/** Takes a pending draft for one button tap; only one tap at a time gets `claimed`. */
export function claimDraft(id: string, chatId: string): ClaimResult {
	const now = new Date()
	dropExpired(now)
	const stored = drafts.get(id)
	if (!stored || stored.draft.chatId !== chatId) return { status: 'missing' }
	if (stored.state === 'saving') return { status: 'busy' }
	if (stored.state === 'done') return { status: 'finished' }
	stored.state = 'saving'
	return { status: 'claimed', draft: stored.draft }
}

/** The tap is handled: later taps on the same buttons change nothing. */
export function finishDraft(id: string) {
	const stored = drafts.get(id)
	if (!stored) return
	stored.state = 'done'
	stored.expiresAt = expiryFrom(new Date())
}

/** Handling failed: the buttons work again. */
export function releaseDraft(id: string) {
	const stored = drafts.get(id)
	if (stored?.state === 'saving') stored.state = 'pending'
}
