import { type FormEvent, type RefObject, useId, useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import {
	GOAL_PRESETS,
	GOAL_STEP,
	MAX_GOAL_REPS,
	parseGoal,
	stepGoal,
} from '../lib/goal-input'
import { WORKOUT_TEST_IDS } from '../test-ids'
import { NumberStepper } from './number-stepper'

interface GoalFormProps {
	goal: number
	/** "December" */
	monthName: string
	/** "November" */
	previousMonthName: string
	/** The number field, which the editor focuses when it opens. */
	inputRef: RefObject<HTMLInputElement | null>
	onSave: (goal: number) => void
	onCancel: () => void
}

/** The month's daily goal: typed, stepped by 5, or picked from presets. */
export function GoalForm({
	goal,
	monthName,
	previousMonthName,
	inputRef,
	onSave,
	onCancel,
}: GoalFormProps) {
	const id = useId()

	const [draft, setDraft] = useState(String(goal))
	const [invalid, setInvalid] = useState(false)

	const titleId = `${id}-title`
	const hintId = `${id}-hint`
	const errorId = `${id}-error`
	const value = parseGoal(draft)
	// The steppers start from the typed number, or the saved goal while it isn't one.
	const current = value ?? goal

	const choose = (next: string) => {
		setDraft(next)
		setInvalid(false)
	}

	const submit = (event: FormEvent) => {
		event.preventDefault()
		if (value === null) {
			setInvalid(true)
			inputRef.current?.focus()
			return
		}
		onSave(value)
	}

	return (
		<form
			data-testid={WORKOUT_TEST_IDS.goalForm}
			noValidate
			onSubmit={submit}
			aria-labelledby={titleId}
			className="space-y-4"
		>
			<div className="space-y-1">
				<p id={titleId} className="text-sm font-semibold text-foreground">
					Daily goal for {monthName}
				</p>
				<p
					id={hintId}
					className="text-xs leading-relaxed text-muted-foreground"
				>
					Counts for every day of {monthName}. {previousMonthName} and earlier
					keep their own goals.
				</p>
			</div>

			<div className="space-y-1.5">
				<NumberStepper
					data-testid={WORKOUT_TEST_IDS.goalInput}
					ref={inputRef}
					size="lg"
					value={draft}
					onValueChange={choose}
					current={current}
					min={1}
					max={MAX_GOAL_REPS}
					step={stepGoal}
					labels={{
						decrease: `${GOAL_STEP} fewer`,
						increase: `${GOAL_STEP} more`,
					}}
					testIds={{
						decrease: WORKOUT_TEST_IDS.goalStepDown,
						increase: WORKOUT_TEST_IDS.goalStepUp,
					}}
					aria-labelledby={titleId}
					aria-describedby={invalid ? errorId : hintId}
					aria-invalid={invalid}
				/>
				<GoalHint invalid={invalid} errorId={errorId} />
			</div>

			<fieldset className="grid grid-cols-5 gap-1.5">
				<legend className="sr-only">Common goals</legend>
				{GOAL_PRESETS.map((preset) => (
					<button
						key={preset}
						data-testid={WORKOUT_TEST_IDS.goalPreset(preset)}
						type="button"
						aria-pressed={value === preset}
						onClick={() => choose(String(preset))}
						className={cn(
							'h-8 rounded-lg border text-xs font-medium tabular-nums transition-colors',
							value === preset
								? 'border-primary bg-primary text-primary-foreground'
								: 'border-border text-muted-foreground hover:bg-muted hover:text-foreground',
						)}
					>
						{preset}
					</button>
				))}
			</fieldset>

			<div className="flex justify-end gap-2">
				<Button type="button" variant="ghost" size="sm" onClick={onCancel}>
					Cancel
				</Button>
				<Button
					data-testid={WORKOUT_TEST_IDS.goalSetBtn}
					type="submit"
					size="sm"
				>
					Save goal
				</Button>
			</div>
		</form>
	)
}

/** Under the number: its unit, or what to fix. */
function GoalHint({ invalid, errorId }: { invalid: boolean; errorId: string }) {
	if (invalid) {
		return (
			<p
				data-testid={WORKOUT_TEST_IDS.goalError}
				id={errorId}
				role="alert"
				className="text-center text-xs text-destructive"
			>
				Enter a whole number from 1 to {MAX_GOAL_REPS}.
			</p>
		)
	}
	return (
		<p className="text-center text-xs text-muted-foreground">push-ups a day</p>
	)
}
