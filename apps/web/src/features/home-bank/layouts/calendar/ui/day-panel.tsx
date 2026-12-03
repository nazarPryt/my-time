import type { BankTransaction } from '@my-time/contracts'
import type { Ref } from 'react'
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

	function remove(transaction: BankTransaction) {
		const category = bank.categories.find(
			(c) => c.id === transaction.categoryId,
		)
		const account = bank.accounts.find((a) => a.id === transaction.accountId)
		const amount = account
			? ` ${formatSignedMoney(transaction.kind, transaction.amountMinor, account.currency)}`
			: ''
		undo.remove(transaction, `${category?.name ?? 'transaction'}${amount}`)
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
				onDelete={remove}
			/>
		</aside>
	)
}
