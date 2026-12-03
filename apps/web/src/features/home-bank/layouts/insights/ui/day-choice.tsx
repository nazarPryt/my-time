import { format, parseISO, subDays } from 'date-fns'
import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Input } from '@/shared/ui/input'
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

/** Today, Yesterday, or any day from a date field. */
export function DayChoice({ value, today, invalid, onChange }: Props) {
	const [picking, setPicking] = useState(false)

	const yesterday = format(subDays(parseISO(today), 1), 'yyyy-MM-dd')
	const choice = picking ? 'pick' : choiceOf(value, today, yesterday)

	return (
		<div className="space-y-2">
			<div className="flex flex-wrap gap-1.5">
				<button
					type="button"
					data-testid={F.today}
					aria-pressed={choice === 'today'}
					onClick={() => {
						setPicking(false)
						onChange(today)
					}}
					className={chipClass(choice === 'today')}
				>
					Today
				</button>
				<button
					type="button"
					data-testid={F.yesterday}
					aria-pressed={choice === 'yesterday'}
					onClick={() => {
						setPicking(false)
						onChange(yesterday)
					}}
					className={chipClass(choice === 'yesterday')}
				>
					Yesterday
				</button>
				<button
					type="button"
					data-testid={F.pickDay}
					aria-pressed={choice === 'pick'}
					onClick={() => setPicking(true)}
					className={chipClass(choice === 'pick')}
				>
					<CalendarDays className="size-3.5" />
					{choice === 'pick' && value ? formatDay(value) : 'Pick a day'}
				</button>
			</div>
			{choice === 'pick' && (
				<Input
					type="date"
					data-testid={F.date}
					aria-label="Day"
					aria-invalid={invalid}
					value={value}
					onChange={(event) => onChange(event.target.value)}
				/>
			)}
		</div>
	)
}
