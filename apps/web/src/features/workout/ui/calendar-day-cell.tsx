import { format, parseISO } from 'date-fns'
import { Check } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { chargeColor } from '../lib/charge-color'
import type { CalendarDay } from '../lib/month-calendar'
import { WORKOUT_TEST_IDS } from '../test-ids'

const CELL = 'relative h-11 sm:h-12 rounded-md border px-1.5 pt-1 pb-1.5'

/** What a screen reader says for the day: "Friday, December 4, today: 140 push-ups, goal reached". */
function spokenDay(day: CalendarDay) {
	const date = `${format(parseISO(day.date), 'EEEE, MMMM d')}${day.today ? ', today' : ''}`
	if (day.future) return date
	if (day.total === 0) return `${date}: no push-ups`
	return `${date}: ${day.total} push-ups${day.goalReached ? ', goal reached' : ''}`
}

/**
 * The day's charge, like a battery: filled from the left by the share of the
 * goal done, its color sliding from red to green as it fills.
 */
function DayCharge({ day }: { day: CalendarDay }) {
	if (day.total === 0) return null
	return (
		<span
			aria-hidden
			className="absolute inset-0 overflow-hidden rounded-[inherit]"
		>
			<span
				className="absolute inset-y-0 left-0"
				style={{
					width: `${Math.max(day.progress * 100, 8)}%`,
					background: chargeColor(day.progress, 0.5),
				}}
			/>
			{day.goalReached && (
				<Check
					className="absolute inset-0 m-auto h-[120%] w-auto text-green-700/30 dark:text-green-300/35"
					strokeWidth={3.5}
				/>
			)}
		</span>
	)
}

export function CalendarDayCell({ day }: { day: CalendarDay }) {
	if (day.future) {
		return (
			<div
				data-testid={WORKOUT_TEST_IDS.calendarDay}
				data-date={day.date}
				className={cn(CELL, 'border-dashed border-border')}
			>
				<span className="sr-only">{spokenDay(day)}</span>
				<span
					aria-hidden
					className="text-[11px] leading-none text-muted-foreground/70"
				>
					{day.dayOfMonth}
				</span>
			</div>
		)
	}

	return (
		<div
			data-testid={WORKOUT_TEST_IDS.calendarDay}
			data-date={day.date}
			data-goal-reached={day.goalReached}
			style={
				day.total > 0
					? { borderColor: chargeColor(day.progress, 0.75) }
					: undefined
			}
			className={cn(
				CELL,
				'flex flex-col justify-between border-border',
				day.goalReached && 'border-2',
				day.today && 'ring-2 ring-inset ring-primary',
			)}
		>
			<DayCharge day={day} />
			<span className="sr-only">{spokenDay(day)}</span>
			<span
				aria-hidden
				className={cn(
					'relative text-[11px] leading-none',
					day.today ? 'font-semibold text-foreground' : 'text-muted-foreground',
				)}
			>
				{day.dayOfMonth}
			</span>
			{day.total > 0 && (
				<span
					data-testid={WORKOUT_TEST_IDS.calendarDayTotal}
					aria-hidden
					className="relative text-xs font-semibold leading-none tabular-nums text-foreground sm:text-sm"
				>
					{day.total}
				</span>
			)}
		</div>
	)
}
