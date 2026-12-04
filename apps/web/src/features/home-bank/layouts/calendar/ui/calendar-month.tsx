import type { BankSubscription } from '@my-time/contracts'
import type { HomeBank } from '../../../model/use-home-bank'
import { HOME_BANK_TEST_IDS as T } from '../../../test-ids'
import { ErrorWithRetry } from '../../../ui/error-with-retry'
import type { CalendarView } from '../model/use-calendar-view'
import { CalendarFooter } from './calendar-footer'
import { CalendarSkeleton } from './calendar-skeleton'
import { MonthGrid } from './month-grid'

interface Props {
	bank: HomeBank
	view: CalendarView
	/** Day → subscriptions charged on it. */
	bills: ReadonlyMap<string, BankSubscription[]>
	onPick: (date: string) => void
}

function CalendarBody({ bank, view, bills, onPick }: Props) {
	if (bank.monthLoading) return <CalendarSkeleton />
	// A first load that failed: the error above says why.
	if (!bank.transactions) return null

	return (
		<>
			<MonthGrid
				grid={view.grid}
				currency={view.currency}
				selectedDay={view.day}
				categories={bank.categories}
				bills={bills}
				loaded={view.loaded}
				onPick={onPick}
			/>
			<CalendarFooter grid={view.grid} loaded={view.loaded} />
		</>
	)
}

/** The month's card: the grid and its note, or why the month didn't load. */
export function CalendarMonth({ bank, view, bills, onPick }: Props) {
	return (
		<section
			aria-label="Calendar"
			className="min-w-0 rounded-xl border border-border bg-card p-1.5 @2xl/cal:p-2.5"
		>
			{bank.monthError && (
				<div className="p-2.5">
					<ErrorWithRetry
						testId={T.monthError}
						retryTestId={T.retryMonth}
						retrying={bank.retryingMonth}
						onRetry={bank.retryMonth}
					>
						{bank.monthError}
					</ErrorWithRetry>
				</div>
			)}
			<CalendarBody bank={bank} view={view} bills={bills} onPick={onPick} />
		</section>
	)
}
