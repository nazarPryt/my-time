import { BANK_TRANSACTION_NOTE_MAX } from '@my-time/contracts'
import { subDays } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import type { MouseEvent } from 'react'
import { cn } from '@/shared/lib/cn'
import { Input } from '@/shared/ui/input'
import { formatDay, todayIso } from '../../../lib/month'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { CHIP_CLASS, CHIP_ON_CLASS, Chip } from './chip'

type Props = {
	day: string
	note: string
	onDayChange: (day: string) => void
	onNoteChange: (note: string) => void
}

/** A click on the chip opens the browser's date picker where it can. */
function openPicker(event: MouseEvent<HTMLInputElement>) {
	try {
		event.currentTarget.showPicker()
	} catch {
		// Not allowed here (or not supported): the input still takes the click.
	}
}

/** Today / Yesterday / another day, and the note. */
export function DayAndNote({ day, note, onDayChange, onNoteChange }: Props) {
	const now = new Date()
	const today = todayIso(now)
	const yesterday = todayIso(subDays(now, 1))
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
			<label
				data-testid={W.pickDate}
				className={cn(
					CHIP_CLASS,
					'relative cursor-pointer has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
					custom && CHIP_ON_CLASS,
				)}
			>
				<CalendarDays className="size-4" />
				{custom ? formatDay(day) : <span className="sr-only">Pick a date</span>}
				<input
					type="date"
					data-testid={W.date}
					aria-label="Pick a date"
					value={day}
					onClick={openPicker}
					onChange={(event) => {
						if (event.target.value) onDayChange(event.target.value)
					}}
					className="absolute inset-0 cursor-pointer opacity-0"
				/>
			</label>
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
