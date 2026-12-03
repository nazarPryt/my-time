import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { formatSignedMoney } from '../../../lib/format-money'
import type { CalendarDay } from '../lib/build-month-grid'
import { dayTitle } from '../lib/calendar-days'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	day: string
	today: string
	calendarDay: CalendarDay | undefined
	onStep: (delta: number) => void
}

/** "-€40.90 · +€50.00": what the day spent and earned, per currency. */
function dayTotal(day: CalendarDay | undefined): string {
	if (!day) return ''
	return [
		...day.spent.map((s) => formatSignedMoney('expense', s.minor, s.currency)),
		...day.income.map((s) => formatSignedMoney('income', s.minor, s.currency)),
	].join(' · ')
}

export function DayPanelHead({ day, today, calendarDay, onStep }: Props) {
	const title = dayTitle(day, today)

	return (
		<div className="flex items-center gap-2 border-b border-border px-2 py-2.5 @2xl/cal:px-3 @2xl/cal:pt-3.5 @2xl/cal:pb-3">
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={C.previousDay}
				aria-label="Previous day"
				onClick={() => onStep(-1)}
			>
				<ChevronLeft />
			</Button>
			<h2
				data-testid={C.panelTitle}
				aria-live="polite"
				className="min-w-0 flex-1 text-[15px] leading-snug font-semibold text-foreground"
			>
				<span className="hidden @2xl/cal:inline">{title.long}</span>
				<span className="@2xl/cal:hidden">{title.short}</span>
			</h2>
			<span
				data-testid={C.panelTotal}
				className="shrink-0 text-xs tabular-nums text-muted-foreground"
			>
				{dayTotal(calendarDay)}
			</span>
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={C.nextDay}
				aria-label="Next day"
				onClick={() => onStep(1)}
			>
				<ChevronRight />
			</Button>
		</div>
	)
}
