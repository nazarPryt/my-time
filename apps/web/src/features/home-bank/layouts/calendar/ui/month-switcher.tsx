import type { Month } from '@my-time/contracts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { formatMonth, shiftMonth } from '../../../lib/month'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	month: Month
	onChange: (month: Month) => void
}

export function MonthSwitcher({ month, onChange }: Props) {
	return (
		<div className="flex w-full items-center justify-between gap-0.5 rounded-[10px] border border-border bg-card p-[3px] @2xl/cal:w-auto">
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={C.previousMonth}
				aria-label="Previous month"
				onClick={() => onChange(shiftMonth(month, -1))}
			>
				<ChevronLeft />
			</Button>
			<h2
				data-testid={C.month}
				aria-live="polite"
				className="min-w-32 text-center text-sm font-semibold text-foreground"
			>
				{formatMonth(month)}
			</h2>
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={C.nextMonth}
				aria-label="Next month"
				onClick={() => onChange(shiftMonth(month, 1))}
			>
				<ChevronRight />
			</Button>
		</div>
	)
}
