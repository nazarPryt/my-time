import { Pencil, Target } from 'lucide-react'
import type { ComponentProps } from 'react'
import { WORKOUT_TEST_IDS } from '../test-ids'

interface GoalChipProps extends ComponentProps<'button'> {
	goal: number
	/** "December" */
	monthName: string
}

/** "December goal 100 ✎": the month's goal, opening its editor. */
export function GoalChip({ goal, monthName, ...props }: GoalChipProps) {
	return (
		<button
			data-testid={WORKOUT_TEST_IDS.goalDisplayBtn}
			type="button"
			className="group inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
			{...props}
		>
			<Target className="size-3" aria-hidden />
			{monthName} goal{' '}
			<span className="font-semibold tabular-nums text-foreground">{goal}</span>
			<Pencil
				className="size-3 opacity-50 transition-opacity group-hover:opacity-100"
				aria-hidden
			/>
		</button>
	)
}
