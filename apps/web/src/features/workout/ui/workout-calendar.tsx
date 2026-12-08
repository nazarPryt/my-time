import type { CalendarWeek } from '../lib/month-calendar'
import { WORKOUT_TEST_IDS } from '../test-ids'
import { CalendarDayCell } from './calendar-day-cell'

const WEEKDAYS = [
	['Mon', 'Monday'],
	['Tue', 'Tuesday'],
	['Wed', 'Wednesday'],
	['Thu', 'Thursday'],
	['Fri', 'Friday'],
	['Sat', 'Saturday'],
	['Sun', 'Sunday'],
] as const

interface WorkoutCalendarProps {
	weeks: CalendarWeek[]
	monthLabel: string
}

/** The month as a table, one cell per day with its push-ups. */
export function WorkoutCalendar({ weeks, monthLabel }: WorkoutCalendarProps) {
	// `relative` keeps the sr-only caption inside; otherwise it is placed
	// against the page and makes it scroll.
	return (
		<div className="relative">
			<table
				data-testid={WORKOUT_TEST_IDS.calendar}
				className="-m-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-1"
			>
				<caption className="sr-only">Push-ups per day, {monthLabel}</caption>
				<thead>
					<tr>
						{WEEKDAYS.map(([short, long]) => (
							<th
								key={short}
								scope="col"
								abbr={long}
								className="pb-0.5 text-[11px] font-medium text-muted-foreground"
							>
								{short}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{weeks.map((week) => (
						<tr key={week.find((day) => day !== null)?.date}>
							{week.map((day, index) => (
								<td
									// Empty cells before and after the month keep their weekday slot.
									key={day?.date ?? index}
									className="p-0 align-top"
								>
									{day && <CalendarDayCell day={day} />}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
