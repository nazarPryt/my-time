import type { MonthGrid } from '../lib/build-month-grid'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

const SCALE = [0.08, 0.2, 0.35, 0.5]

function note(grid: MonthGrid): string {
	if (grid.pastDays === 0) return 'This month hasn’t started yet.'
	if (grid.emptyDays === 0) return 'Every day so far has something recorded.'
	const days = grid.emptyDays === 1 ? '1 day' : `${grid.emptyDays} days`
	return `${days} with nothing recorded — pick one to fill it in`
}

interface Props {
	grid: MonthGrid
	loaded: boolean
}

/** How many days are still blank, and what the tint means. */
export function CalendarFooter({ grid, loaded }: Props) {
	return (
		<div className="flex items-center justify-between gap-3 px-1.5 pt-2.5 pb-0.5 text-xs text-muted-foreground">
			<span data-testid={C.emptyDays}>{loaded ? note(grid) : ' '}</span>
			<span
				aria-hidden
				className="hidden shrink-0 items-center gap-1.5 @2xl/cal:flex"
			>
				less
				{SCALE.map((opacity) => (
					<i
						key={opacity}
						className="h-2.5 w-4 rounded-[3px] bg-[oklch(0.72_0.17_40)]"
						style={{ opacity }}
					/>
				))}
				more spent
			</span>
		</div>
	)
}
