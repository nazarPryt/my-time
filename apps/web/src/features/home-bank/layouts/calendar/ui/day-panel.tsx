import type { BankTransaction } from '@my-time/contracts'
import { type Ref, useState } from 'react'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { formatSignedMoney } from '../../../lib/format-money'
import { useDeleteWithUndo } from '../../../model/use-delete-with-undo'
import type { HomeBank } from '../../../model/use-home-bank'
import type { CalendarView } from '../model/use-calendar-view'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { DayEntries } from './day-entries'
import { DayForm } from './day-form'
import { DayPanelHead } from './day-panel-head'

interface Props {
	bank: HomeBank
	view: CalendarView
	ref?: Ref<HTMLElement>
	/** Opens an entry in the form and puts the cursor in its amount. */
	onEdit: (transaction: BankTransaction) => void
}

/** The picked day (today until one is picked): its entries and a form to add to it. */
export function DayPanel({ bank, view, ref, onEdit }: Props) {
	const undo = useDeleteWithUndo()

	const [deleting, setDeleting] = useState<BankTransaction | null>(null)

	/** "Groceries -€12.50", for the confirmation and the "Deleted …" toast. */
	function describe(transaction: BankTransaction) {
		const category = bank.categories.find(
			(c) => c.id === transaction.categoryId,
		)
		const account = bank.accounts.find((a) => a.id === transaction.accountId)
		const amount = account
			? ` ${formatSignedMoney(transaction.kind, transaction.amountMinor, account.currency)}`
			: ''
		return `${category?.name ?? 'transaction'}${amount}`
	}

	function confirmDelete() {
		if (deleting) undo.remove(deleting, describe(deleting))
		setDeleting(null)
		view.stopEditing()
	}

	return (
		<aside
			ref={ref}
			data-testid={C.panel}
			aria-label="Day"
			className="scroll-mt-4 overflow-hidden rounded-xl border border-border bg-card @4xl/cal:sticky @4xl/cal:top-0"
		>
			<DayPanelHead
				day={view.day}
				today={view.today}
				calendarDay={view.calendarDay}
				onStep={view.stepDay}
			/>
			<DayEntries
				calendarDay={view.calendarDay}
				loaded={view.loaded}
				accounts={bank.accounts}
				categories={bank.categories}
				editingId={view.editing?.id ?? null}
				onEdit={onEdit}
			/>
			{/* A new key for each entry opened starts the form from that entry. */}
			<DayForm
				key={view.editing?.id ?? 'new'}
				day={view.day}
				today={view.today}
				transaction={view.editing}
				accounts={bank.accounts}
				categories={bank.categories}
				deleting={undo.pending}
				onDone={view.stopEditing}
				onDelete={setDeleting}
			/>
			<ConfirmDialog
				open={deleting !== null}
				onOpenChange={(open) => !open && setDeleting(null)}
				title={`Delete ${deleting ? describe(deleting) : 'transaction'}?`}
				description="It's removed from this day and your balances. You can undo it right after."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={confirmDelete}
			/>
		</aside>
	)
}
