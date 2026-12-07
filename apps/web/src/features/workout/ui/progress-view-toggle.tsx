import { CalendarDays, ChartColumn } from 'lucide-react'
import { useId } from 'react'
import { WORKOUT_TEST_IDS } from '../test-ids'

export type ProgressView = 'chart' | 'calendar'

const VIEWS = [
	{ id: 'chart', label: 'Chart', icon: ChartColumn },
	{ id: 'calendar', label: 'Calendar', icon: CalendarDays },
] as const

interface ProgressViewToggleProps {
	value: ProgressView
	onChange: (view: ProgressView) => void
}

/** Chart or calendar for the month; radio buttons, so arrow keys switch. */
export function ProgressViewToggle({
	value,
	onChange,
}: ProgressViewToggleProps) {
	const name = useId()

	return (
		// `relative` keeps the sr-only legend and radios inside; otherwise they
		// are placed against the page and make it scroll.
		<fieldset
			data-testid={WORKOUT_TEST_IDS.viewToggle}
			className="relative flex shrink-0 items-center gap-0.5 rounded-lg bg-muted p-0.5"
		>
			<legend className="sr-only">Show push-ups as</legend>
			{VIEWS.map(({ id, label, icon: Icon }) => (
				<label
					key={id}
					data-testid={WORKOUT_TEST_IDS.viewOption(id)}
					className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground has-[:checked]:bg-card has-[:checked]:text-foreground has-[:checked]:shadow-xs has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
				>
					<input
						type="radio"
						name={name}
						value={id}
						checked={value === id}
						onChange={() => onChange(id)}
						className="sr-only"
					/>
					<Icon size={14} aria-hidden />
					<span className="sr-only sm:not-sr-only">{label}</span>
				</label>
			))}
		</fieldset>
	)
}
