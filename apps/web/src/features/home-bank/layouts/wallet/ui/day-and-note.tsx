import { BANK_TRANSACTION_NOTE_MAX } from '@my-time/contracts'
import { CalendarDays } from 'lucide-react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { DatePickerPopover } from '@/shared/ui/date-picker'
import { Input } from '@/shared/ui/input'
import { dayBefore, formatDay, todayIso } from '../../../lib/month'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { Chip } from './chip'

type Props = {
	day: string
	note: string
	onDayChange: (day: string) => void
	onNoteChange: (note: string) => void
}

/** Today / Yesterday / another day, and the note. */
export function DayAndNote({ day, note, onDayChange, onNoteChange }: Props) {
	const timeZone = useAccountTimeZone()

	const today = todayIso(timeZone)
	const yesterday = dayBefore(today)
	const custom = day !== today && day !== yesterday

	return (
		<div className="mt-2 flex flex-wrap items-center gap-2 md:mt-3.5">
			<Chip
				data-testid={W.today}
				aria-pressed={day === today}
				onClick={() => onDayChange(today)}
			>
				Today
			</Chip>
			<Chip
				data-testid={W.yesterday}
				aria-pressed={day === yesterday}
				onClick={() => onDayChange(yesterday)}
			>
				Yesterday
			</Chip>
			<DatePickerPopover value={day} onChange={onDayChange} today={today}>
				<Chip
					data-testid={W.date}
					data-value={day}
					aria-label={custom ? `Date: ${formatDay(day)}` : 'Pick a date'}
					aria-pressed={custom}
				>
					<CalendarDays className="size-4" />
					{custom && formatDay(day)}
				</Chip>
			</DatePickerPopover>
			<Input
				data-testid={W.note}
				aria-label="Note"
				placeholder="Note"
				autoComplete="off"
				maxLength={BANK_TRANSACTION_NOTE_MAX}
				value={note}
				onChange={(event) => onNoteChange(event.target.value)}
				className="h-[38px] min-w-32 flex-1"
			/>
		</div>
	)
}
