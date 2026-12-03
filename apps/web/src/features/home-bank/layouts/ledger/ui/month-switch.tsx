import type { Month } from '@my-time/contracts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { formatMonth, shiftMonth } from '../../../lib/month'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	month: Month
	onChange: (month: Month) => void
}

export function MonthSwitch({ month, onChange }: Props) {
	return (
		<div className="inline-flex items-center gap-0.5 rounded-[10px] border border-border bg-card/50 p-[3px] max-md:w-full max-md:justify-between">
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={T.previousMonth}
				aria-label="Previous month"
				onClick={() => onChange(shiftMonth(month, -1))}
				className="text-muted-foreground"
			>
				<ChevronLeft />
			</Button>
			<h2
				data-testid={T.month}
				aria-live="polite"
				className="min-w-32 text-center text-sm font-semibold"
			>
				{formatMonth(month)}
			</h2>
			<Button
				variant="ghost"
				size="icon-sm"
				data-testid={T.nextMonth}
				aria-label="Next month"
				onClick={() => onChange(shiftMonth(month, 1))}
				className="text-muted-foreground"
			>
				<ChevronRight />
			</Button>
		</div>
	)
}
