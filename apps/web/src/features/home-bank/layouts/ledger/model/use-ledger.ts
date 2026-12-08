import type { BankTransaction, BankTransactionKind } from '@my-time/contracts'
import { useState } from 'react'
import { useDeleteWithUndo } from '../../../model/use-delete-with-undo'
import type { HomeBank } from '../../../model/use-home-bank'
import { describeTransaction } from '../lib/describe-transaction'
import { useComposer } from './use-composer'
import { useFlash } from './use-flash'
import { useIsWide } from './use-is-wide'
import { useNewEntryShortcut } from './use-new-entry-shortcut'

/**
 * The page's moving parts: the composer (beside the list, or in a sheet on
 * a narrow screen), the row being edited, the row just saved, and deletes.
 */
export function useLedger(bank: HomeBank) {
	const wide = useIsWide()
	const { flashId, flash } = useFlash()
	const deletes = useDeleteWithUndo()
	const composer = useComposer({ bank, inline: wide, onSaved: afterSave })

	const [sheetOpen, setSheetOpen] = useState(false)

	const editingId = composer.draft.editing?.id ?? null

	function afterSave(transaction: BankTransaction) {
		flash(transaction.id)
		setSheetOpen(false)
	}

	function closeSheet() {
		setSheetOpen(false)
		if (composer.draft.editing) composer.clear()
	}

	/** The phone's "+ Income" / "− Expense" buttons. */
	function addNew(kind: BankTransactionKind) {
		composer.startNew(kind)
		setSheetOpen(true)
	}

	function edit(transaction: BankTransaction) {
		composer.startEdit(transaction)
		if (!wide) setSheetOpen(true)
	}

	function remove(transaction: BankTransaction) {
		if (transaction.id === editingId) {
			composer.clear()
			setSheetOpen(false)
		}
		deletes.remove(
			transaction,
			describeTransaction(transaction, bank.categories, bank.accounts),
		)
	}

	function onShortcut() {
		if (wide) composer.focusAmount()
		else setSheetOpen(true)
	}

	useNewEntryShortcut(onShortcut)

	return {
		wide,
		flashId,
		editingId,
		composer,
		sheetOpen: sheetOpen && !wide,
		closeSheet,
		addNew,
		edit,
		remove,
	}
}

export type Ledger = ReturnType<typeof useLedger>
