import { CalendarDays } from 'lucide-react'
import { DatePickerPopover } from '@/shared/ui/date-picker'
import { formatDay } from '../../../lib/month'
import { dayBefore, dayChoice } from '../lib/day-choice'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { Chip } from './chip'

type Props = {
	day: string
	today: string
	onPick: (day: string) => void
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
			<DatePickerPopover value={day} onChange={onPick} today={today}>
				<Chip on={choice === 'picked'} data-testid={T.pickDay} data-value={day}>
					<CalendarDays className="size-3.5" />
					{choice === 'picked' ? formatDay(day) : 'Pick a day'}
				</Chip>
			</DatePickerPopover>
		</div>
	)
}
