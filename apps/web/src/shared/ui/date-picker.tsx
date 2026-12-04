import {
	addMonths,
	eachDayOfInterval,
	endOfMonth,
	endOfWeek,
	format,
	isSameMonth,
	isValid,
	parseISO,
	startOfMonth,
	startOfWeek,
} from 'date-fns'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import { cn } from '@/shared/lib/cn.ts'
import { Button } from './button'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

const DAY = 'yyyy-MM-dd'
const WEEK = { weekStartsOn: 1 } as const

type Props = Omit<ComponentProps<'button'>, 'value' | 'onChange'> & {
	/** "yyyy-MM-dd", or '' for none. */
	value: string
	onChange: (day: string) => void
	/** The earliest day that can be picked ("yyyy-MM-dd"). */
	min?: string
	/** The day "Today" picks and marks ("yyyy-MM-dd"). */
	today: string
	placeholder?: string
}

function toDate(day: string): Date | null {
	const date = parseISO(day)
	return isValid(date) ? date : null
}

function monthDays(month: Date): Date[] {
	return eachDayOfInterval({
		start: startOfWeek(startOfMonth(month), WEEK),
		end: endOfWeek(endOfMonth(month), WEEK),
	})
}

/**
 * A date field that always reads the same ("Fri, 4 Dec 2026"), whatever the
 * browser's locale, unlike `<input type="date">` (12/04/2026 in en-US).
 */
export function DatePicker({
	value,
	onChange,
	min,
	today,
	placeholder = 'Choose a date',
	className,
	...props
}: Props) {
	const [open, setOpen] = useState(false)
	const [month, setMonth] = useState(() =>
		startOfMonth(toDate(value) ?? parseISO(today)),
	)

	const selected = toDate(value)
	const weekdays = monthDays(month).slice(0, 7)

	function changeOpen(next: boolean) {
		if (next) setMonth(startOfMonth(selected ?? parseISO(today)))
		setOpen(next)
	}

	function pick(day: string) {
		onChange(day)
		setOpen(false)
	}

	return (
		<Popover open={open} onOpenChange={changeOpen}>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="outline"
					data-value={value}
					className={cn(
						'w-full justify-between font-normal tabular-nums',
						!selected && 'text-muted-foreground',
						className,
					)}
					{...props}
				>
					{selected ? format(selected, 'EEE, d MMM yyyy') : placeholder}
					<CalendarIcon className="text-muted-foreground" />
				</Button>
			</PopoverTrigger>
			<PopoverContent align="start" className="w-72 p-3">
				<div className="mb-2 flex items-center justify-between">
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Previous month"
						onClick={() => setMonth(addMonths(month, -1))}
					>
						<ChevronLeft />
					</Button>
					<p className="text-sm font-medium" aria-live="polite">
						{format(month, 'MMMM yyyy')}
					</p>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						aria-label="Next month"
						onClick={() => setMonth(addMonths(month, 1))}
					>
						<ChevronRight />
					</Button>
				</div>
				<div className="grid grid-cols-7 gap-0.5 text-center">
					{weekdays.map((day) => (
						<span
							key={day.toISOString()}
							className="py-1 text-[11px] font-medium text-muted-foreground"
						>
							{format(day, 'EEEEEE')}
						</span>
					))}
					{monthDays(month).map((date) => {
						const day = format(date, DAY)
						return (
							<button
								key={day}
								type="button"
								data-day={day}
								aria-label={format(date, 'EEEE, d MMMM yyyy')}
								aria-pressed={day === value}
								disabled={min !== undefined && day < min}
								onClick={() => pick(day)}
								className={cn(
									'h-8 rounded-md text-sm tabular-nums transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-30',
									!isSameMonth(date, month) && 'text-muted-foreground/60',
									day === today && 'font-semibold ring-1 ring-border',
									day === value &&
										'bg-primary text-primary-foreground hover:bg-primary',
								)}
							>
								{format(date, 'd')}
							</button>
						)
					})}
				</div>
				<div className="mt-2 flex justify-end border-t border-border pt-2">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => pick(today)}
					>
						Today
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	)
}
