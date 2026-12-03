import { CalendarDays } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { formatDay } from '../../../lib/month'
import { dayBefore, dayChoice } from '../lib/day-choice'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { Chip, chipClassName } from './chip'

type Props = {
	day: string
	today: string
	onPick: (day: string) => void
}

function openPicker(input: HTMLInputElement) {
	try {
		input.showPicker()
	} catch {
		// Older browsers open it from the field itself.
	}
}

/** Today / Yesterday / any day from the calendar. */
export function DayChips({ day, today, onPick }: Props) {
	const choice = dayChoice(day, today)

	return (
		<div className="flex flex-wrap gap-1.5">
			<Chip
				on={choice === 'today'}
				data-testid={T.today}
				onClick={() => onPick(today)}
			>
				Today
			</Chip>
			<Chip
				on={choice === 'yesterday'}
				data-testid={T.yesterday}
				onClick={() => onPick(dayBefore(today))}
			>
				Yesterday
			</Chip>
			<label
				className={cn(
					chipClassName(choice === 'picked'),
					'relative cursor-pointer has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
				)}
			>
				<CalendarDays className="size-3.5" />
				{choice === 'picked' ? formatDay(day) : 'Pick a day'}
				<input
					type="date"
					data-testid={T.pickDay}
					aria-label="Pick a day"
					value={day}
					onChange={(event) => {
						if (event.target.value) onPick(event.target.value)
					}}
					onClick={(event) => openPicker(event.currentTarget)}
					className="absolute inset-0 cursor-pointer opacity-0"
				/>
			</label>
		</div>
	)
}
