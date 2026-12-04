import type {
	BankCategory,
	BankSubscription,
	Currency,
} from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import { Fragment, useMemo } from 'react'
import { cn } from '@/shared/lib/cn'
import type { MonthGrid as Grid } from '../lib/build-month-grid'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { DayCell } from './day-cell'
import { WeekTotal } from './week-total'

interface Props {
	grid: Grid
	currency: Currency
	selectedDay: string
	categories: readonly BankCategory[]
	/** Day → subscriptions charged on it. */
	bills: ReadonlyMap<string, BankSubscription[]>
	/** False while the month loads: the days show, dimmed and empty. */
	loaded: boolean
	onPick: (date: string) => void
}

const NO_BILLS: BankSubscription[] = []

const HEAD =
	'px-0 pt-0.5 pb-1 text-center text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground @2xl/cal:px-2 @2xl/cal:pt-1 @2xl/cal:pb-1.5 @2xl/cal:text-left @2xl/cal:text-[11.5px]'

/** Monday-to-Sunday weeks, with each week's spending on the right. */
export function MonthGrid({
	grid,
	currency,
	selectedDay,
	categories,
	bills,
	loaded,
	onPick,
}: Props) {
	const byId = useMemo(
		() => new Map(categories.map((c) => [c.id, c])),
		[categories],
	)
	const weekdays = grid.weeks[0]?.days.map((d) =>
		format(parseISO(d.date), 'EEE'),
	)

	return (
		<div
			data-testid={C.grid}
			aria-busy={!loaded}
			className={cn(
				'grid grid-cols-7 gap-[3px] transition-opacity @2xl/cal:grid-cols-[repeat(7,minmax(0,1fr))_84px] @2xl/cal:gap-1',
				!loaded && 'opacity-50',
			)}
		>
			{weekdays?.map((name) => (
				<div key={name} aria-hidden className={HEAD}>
					{name}
				</div>
			))}
			<div
				aria-hidden
				className={cn(HEAD, 'hidden @2xl/cal:block @2xl/cal:text-right')}
			>
				Week
			</div>
			{grid.weeks.map((week, index) => (
				<Fragment key={week.days[0]?.date}>
					{week.days.map((day) => (
						<DayCell
							key={day.date}
							day={day}
							currency={currency}
							selected={day.date === selectedDay}
							categories={byId}
							bills={bills.get(day.date) ?? NO_BILLS}
							onPick={onPick}
						/>
					))}
					<WeekTotal week={week} index={index} currency={currency} />
				</Fragment>
			))}
		</div>
	)
}
