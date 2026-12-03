import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import type { CalendarDay } from '../lib/build-month-grid'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { DayEntry } from './day-entry'

interface Props {
	calendarDay: CalendarDay | undefined
	loaded: boolean
	accounts: readonly BankAccount[]
	categories: readonly BankCategory[]
	editingId: string | null
	onEdit: (transaction: BankTransaction) => void
}

/** The picked day's entries, or why there are none. */
export function DayEntries({
	calendarDay,
	loaded,
	accounts,
	categories,
	editingId,
	onEdit,
}: Props) {
	if (!loaded || !calendarDay) return <div aria-hidden className="h-16" />

	if (calendarDay.transactions.length === 0) {
		return (
			<p
				data-testid={C.entriesEmpty}
				className="px-4 py-6 text-center text-sm text-muted-foreground"
			>
				{calendarDay.future
					? 'This day hasn’t happened yet.'
					: 'Nothing recorded on this day.'}
			</p>
		)
	}

	return (
		<ul
			data-testid={C.entries}
			aria-label="Entries"
			className="py-1 @4xl/cal:max-h-[300px] @4xl/cal:overflow-y-auto"
		>
			{calendarDay.transactions.map((transaction) => (
				<DayEntry
					key={transaction.id}
					transaction={transaction}
					account={accounts.find((a) => a.id === transaction.accountId)}
					category={categories.find((c) => c.id === transaction.categoryId)}
					editing={transaction.id === editingId}
					onEdit={() => onEdit(transaction)}
				/>
			))}
		</ul>
	)
}
