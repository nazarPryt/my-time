import type { BankAccount, BankTransaction } from '@my-time/contracts'
import { useState } from 'react'

/** `create` adds an account; an account renames that one. */
export type AccountDialogTarget = 'create' | BankAccount
/** `add` opens an empty form; a transaction opens it for editing. */
export type TransactionDialogTarget = 'add' | BankTransaction

function useDialog<Target>() {
	const [target, setTarget] = useState<Target | null>(null)

	return {
		target,
		open: (next: Target) => setTarget(next),
		close: () => setTarget(null),
	}
}

export function useHomeBankDialogs() {
	return {
		account: useDialog<AccountDialogTarget>(),
		transaction: useDialog<TransactionDialogTarget>(),
		deleteAccount: useDialog<BankAccount>(),
		deleteTransaction: useDialog<BankTransaction>(),
	}
}

export type HomeBankDialogs = ReturnType<typeof useHomeBankDialogs>
