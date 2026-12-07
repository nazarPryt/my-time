import { Plus } from 'lucide-react'
import { type FormEvent, useId, useRef, useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { MAX_SET_REPS, parseReps } from '../lib/parse-reps'
import { WORKOUT_TEST_IDS } from '../test-ids'

interface CustomRepsFormProps {
	onAdd: (reps: number) => void
	disabled?: boolean
}

/** Logs a set of any size; the number stays, so the next set is one more Enter. */
export function CustomRepsForm({ onAdd, disabled }: CustomRepsFormProps) {
	const id = useId()

	const [value, setValue] = useState('')
	const [error, setError] = useState<string | null>(null)

	const inputRef = useRef<HTMLInputElement>(null)

	const inputId = `${id}-reps`
	const errorId = `${id}-error`

	const submit = (event: FormEvent) => {
		event.preventDefault()
		const reps = parseReps(value)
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
				className="flex items-center gap-3 rounded-xl border border-border bg-card p-2 pl-4"
			>
				<label
					htmlFor={inputId}
					className="text-sm text-muted-foreground whitespace-nowrap"
				>
					Any number
				</label>
				<Input
					data-testid={WORKOUT_TEST_IDS.customRepsInput}
					ref={inputRef}
					id={inputId}
					type="number"
					inputMode="numeric"
					min={1}
					max={MAX_SET_REPS}
					step={1}
					placeholder="e.g. 12"
					value={value}
					onChange={(event) => {
						setValue(event.target.value)
						setError(null)
					}}
					aria-invalid={error !== null}
					aria-describedby={error ? errorId : undefined}
					className="h-10 text-center text-base font-semibold tabular-nums md:text-base [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
				/>
				<Button
					data-testid={WORKOUT_TEST_IDS.customRepsSubmit}
					type="submit"
					disabled={disabled}
					className="h-10 px-4"
				>
					<Plus aria-hidden />
					Add set
				</Button>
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
