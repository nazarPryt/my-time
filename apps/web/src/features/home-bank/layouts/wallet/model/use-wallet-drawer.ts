import type { BankTransaction, BankTransactionKind } from '@my-time/contracts'
import { useState } from 'react'
import type { DrawerTarget } from '../lib/draft'

/**
 * The add drawer's open state. The target stays after closing so the drawer
 * slides out with what it showed; `openings` keys its content, so every
 * opening starts from a fresh draft.
 */
export function useWalletDrawer() {
	const [target, setTarget] = useState<DrawerTarget | null>(null)
	const [open, setOpen] = useState(false)
	const [openings, setOpenings] = useState(0)

	function show(next: DrawerTarget) {
		setTarget(next)
		setOpenings((count) => count + 1)
		setOpen(true)
	}

	return {
		target,
		open,
		openings,
		add: (kind: BankTransactionKind) => show({ kind }),
		edit: (transaction: BankTransaction) => show({ transaction }),
		close: () => setOpen(false),
	}
}

export type WalletDrawer = ReturnType<typeof useWalletDrawer>
