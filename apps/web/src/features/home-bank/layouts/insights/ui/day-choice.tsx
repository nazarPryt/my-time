import { format, parseISO, subDays } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { DatePickerPopover } from '@/shared/ui/date-picker'
import { formatDay } from '../../../lib/month'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

const F = I.form

type Choice = 'today' | 'yesterday' | 'pick'

interface Props {
	/** "2026-11-24" */
	value: string
	today: string
	invalid: boolean
	onChange: (day: string) => void
}

function choiceOf(value: string, today: string, yesterday: string): Choice {
	if (value === today) return 'today'
	if (value === yesterday) return 'yesterday'
	return 'pick'
}

const CHIP =
	'inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'

function chipClass(selected: boolean) {
	return cn(
		CHIP,
		selected
			? 'border-primary bg-primary/12 text-foreground dark:bg-primary/30'
			: 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/60',
	)
}

export function DayChoice({ value, today, invalid, onChange }: Props) {
	const yesterday = format(subDays(parseISO(today), 1), 'yyyy-MM-dd')
	const choice = choiceOf(value, today, yesterday)

	return (
		<div className="flex flex-wrap gap-1.5">
			<button
				type="button"
				data-testid={F.today}
				aria-pressed={choice === 'today'}
				onClick={() => onChange(today)}
				className={chipClass(choice === 'today')}
			>
				Today
			</button>
			<button
				type="button"
				data-testid={F.yesterday}
				aria-pressed={choice === 'yesterday'}
				onClick={() => onChange(yesterday)}
				className={chipClass(choice === 'yesterday')}
			>
				Yesterday
			</button>
			<DatePickerPopover value={value} onChange={onChange} today={today}>
				<button
					type="button"
					data-testid={F.pickDay}
					data-value={value}
					aria-pressed={choice === 'pick'}
					aria-invalid={invalid}
					className={chipClass(choice === 'pick')}
				>
					<CalendarDays className="size-3.5" />
					{choice === 'pick' && value ? formatDay(value) : 'Pick a day'}
				</button>
			</DatePickerPopover>
		</div>
	)
}
