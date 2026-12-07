import { Plus } from 'lucide-react'
import { type FormEvent, useId, useRef, useState } from 'react'
import { Button } from '@/shared/ui/button'
import { MAX_SET_REPS, parseReps, stepReps } from '../lib/parse-reps'
import { DEFAULT_CUSTOM_REPS } from '../model/constants'
import { WORKOUT_TEST_IDS } from '../test-ids'
import { NumberStepper } from './number-stepper'

interface CustomRepsFormProps {
	onAdd: (reps: number) => void
	/** The number to start from, e.g. the last set's reps. */
	initialReps?: number
	disabled?: boolean
}

/**
 * Logs a set of any size, set with − and + (held to keep going) or typed.
 * The number stays, so the next set is one more tap.
 */
export function CustomRepsForm({
	onAdd,
	initialReps = DEFAULT_CUSTOM_REPS,
	disabled,
}: CustomRepsFormProps) {
	const id = useId()

	const [value, setValue] = useState(String(initialReps))
	const [error, setError] = useState<string | null>(null)

	const inputRef = useRef<HTMLInputElement>(null)

	const inputId = `${id}-reps`
	const errorId = `${id}-error`
	const reps = parseReps(value)

	const change = (next: string) => {
		setValue(next)
		setError(null)
	}

	const submit = (event: FormEvent) => {
		event.preventDefault()
		if (reps === null) {
			setError(`Enter a whole number from 1 to ${MAX_SET_REPS}.`)
			inputRef.current?.focus()
			return
		}
		setError(null)
		onAdd(reps)
	}

	return (
		<div className="space-y-1.5">
			<form
				data-testid={WORKOUT_TEST_IDS.customRepsForm}
				noValidate
				onSubmit={submit}
				className="space-y-2.5 rounded-xl border border-border bg-card p-3"
			>
				<label
					htmlFor={inputId}
					className="block px-1 text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground/60"
				>
					Any number
				</label>
				{/* Add set moves under the number, full width, when they don't fit side by side. */}
				<div className="flex flex-wrap items-center gap-2">
					<div className="min-w-40 grow-999 basis-40">
						<NumberStepper
							data-testid={WORKOUT_TEST_IDS.customRepsInput}
							ref={inputRef}
							id={inputId}
							value={value}
							onValueChange={change}
							current={reps ?? initialReps}
							min={1}
							max={MAX_SET_REPS}
							step={stepReps}
							labels={{ decrease: '1 rep fewer', increase: '1 rep more' }}
							testIds={{
								decrease: WORKOUT_TEST_IDS.customRepsStepDown,
								increase: WORKOUT_TEST_IDS.customRepsStepUp,
							}}
							aria-invalid={error !== null}
							aria-describedby={error ? errorId : undefined}
						/>
					</div>
					<Button
						data-testid={WORKOUT_TEST_IDS.customRepsSubmit}
						type="submit"
						disabled={disabled}
						className="h-11 grow px-4"
					>
						<Plus aria-hidden />
						Add set
					</Button>
				</div>
			</form>
			{error && (
				<p
					data-testid={WORKOUT_TEST_IDS.customRepsError}
					id={errorId}
					role="alert"
					className="px-1 text-xs text-destructive"
				>
					{error}
				</p>
			)}
		</div>
	)
}
