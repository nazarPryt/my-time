import { Target } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { WORKOUT_TEST_IDS } from '../test-ids'

interface Props {
	goal: number
	onGoalChange: (newGoal: number) => void
}

export function GoalEditor({ goal, onGoalChange }: Props) {
	const [editing, setEditing] = useState(false)
	const [input, setInput] = useState('')

	const inputRef = useRef<HTMLInputElement>(null)

	const commit = () => {
		const next = parseInt(input, 10)
		if (!Number.isNaN(next) && next > 0) onGoalChange(next)
		setEditing(false)
		setInput('')
	}

	useEffect(() => {
		if (editing) inputRef.current?.focus()
	}, [editing])

	if (!editing) {
		return (
			<button
				data-testid={WORKOUT_TEST_IDS.goalDisplayBtn}
				type="button"
				onClick={() => {
					setEditing(true)
					setInput(String(goal))
				}}
				className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
			>
				<Target size={10} strokeWidth={2} />
				{goal}
			</button>
		)
	}

	return (
		<div className="flex items-center gap-1.5">
			<input
				data-testid={WORKOUT_TEST_IDS.goalInput}
				ref={inputRef}
				type="number"
				value={input}
				onChange={(e) => setInput(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === 'Enter') commit()
					if (e.key === 'Escape') setEditing(false)
				}}
				className="w-20 h-6 rounded border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-foreground/40 tabular-nums"
			/>
			<button
				data-testid={WORKOUT_TEST_IDS.goalSetBtn}
				type="button"
				onClick={commit}
				className="text-xs font-medium text-foreground hover:opacity-70 transition-opacity"
			>
				Set
			</button>
		</div>
	)
}
