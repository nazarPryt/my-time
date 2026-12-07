import { WORKOUT_TEST_IDS } from '../test-ids'
import { GoalEditor } from './goal-editor'

interface HeroCounterProps {
	total: number
	goal: number
	/** The month `goal` is for, "2026-12". */
	goalMonth: string
	onGoalChange: (newGoal: number) => void
}

export function HeroCounter({
	total,
	goal,
	goalMonth,
	onGoalChange,
}: HeroCounterProps) {
	const pct = Math.min(Math.round((total / goal) * 100), 100)
	const done = total >= goal

	return (
		<div
			data-testid={WORKOUT_TEST_IDS.heroCounter}
			className="rounded-xl border border-border bg-card p-7 flex flex-col items-center gap-5"
		>
			<span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground/60">
				Push-ups today
			</span>

			<span
				data-testid={WORKOUT_TEST_IDS.totalReps}
				key={total}
				className="counter-pop font-bold tabular-nums text-foreground leading-none select-none"
				style={{
					fontSize: 'clamp(72px, 14vw, 104px)',
					letterSpacing: '-0.04em',
				}}
			>
				{total}
			</span>

			<div className="w-full space-y-2">
				<div className="w-full h-0.75 rounded-full bg-muted overflow-hidden">
					<div
						data-testid={WORKOUT_TEST_IDS.progressBarFill}
						className="h-full rounded-full bg-foreground transition-all duration-500 ease-out"
						style={{ width: `${pct}%` }}
					/>
				</div>
				<div className="flex items-center justify-between">
					<span className="text-xs text-muted-foreground tabular-nums">
						{done ? (
							<span
								data-testid={WORKOUT_TEST_IDS.goalReached}
								className="text-foreground font-medium"
							>
								Goal reached ✓
							</span>
						) : (
							<span data-testid={WORKOUT_TEST_IDS.repsLeft}>
								{goal - total} left
							</span>
						)}
					</span>

					<GoalEditor
						goal={goal}
						month={goalMonth}
						onGoalChange={onGoalChange}
					/>
				</div>
			</div>
		</div>
	)
}
