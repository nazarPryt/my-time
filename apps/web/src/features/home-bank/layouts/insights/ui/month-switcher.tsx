import type { Month } from '@my-time/contracts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { formatMonth, shiftMonth } from '../../../lib/month'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	month: Month
	onChange: (month: Month) => void
}

export function MonthSwitcher({ month, onChange }: Props) {
	return (
		<div className="flex h-10 items-center rounded-[10px] border border-border bg-background/70 p-0.5 dark:bg-black/20">
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={I.previousMonth}
				aria-label="Previous month"
				onClick={() => onChange(shiftMonth(month, -1))}
			>
				<ChevronLeft />
			</Button>
			<h2
				data-testid={I.month}
				aria-live="polite"
				className="px-0.5 text-center text-[15px] sm:min-w-32 sm:px-1 font-semibold text-foreground"
			>
				{formatMonth(month)}
			</h2>
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={I.nextMonth}
				aria-label="Next month"
				onClick={() => onChange(shiftMonth(month, 1))}
			>
				<ChevronRight />
			</Button>
		</div>
	)
}
