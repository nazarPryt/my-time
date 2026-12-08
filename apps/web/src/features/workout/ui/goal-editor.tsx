import { format, parse, subMonths } from 'date-fns'
import { type RefObject, useRef, useState } from 'react'
import { useMediaQuery } from '@/shared/lib/use-media-query'
import { Dialog, DialogTrigger } from '@/shared/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { GoalChip } from './goal-chip'
import { GoalForm } from './goal-form'
import { GoalSheet } from './goal-sheet'

/** Tailwind's `sm`: from here the editor opens next to the chip. */
const WIDE = '(min-width: 40rem)'

interface Props {
	goal: number
	/** The month the goal is for, "2026-12": the account's current month. */
	month: string
	onGoalChange: (newGoal: number) => void
}

/**
 * Where focus goes when the editor opens. On a touch screen the keyboard
 * would cover the − and + and the presets, so the first button takes focus
 * and the number waits for a tap; elsewhere the number starts selected, so
 * typing replaces it.
 */
function focusNumberUnlessTouch(
	event: Event,
	inputRef: RefObject<HTMLInputElement | null>,
) {
	if (window.matchMedia('(pointer: coarse)').matches) return
	event.preventDefault()
	inputRef.current?.focus()
	inputRef.current?.select()
}

/**
 * The current month's daily goal as a chip that opens its editor: a popover
 * beside it on a wide screen, a sheet from the bottom on a narrow one. Past
 * months keep their own goal.
 */
export function GoalEditor({ goal, month, onGoalChange }: Props) {
	const wide = useMediaQuery(WIDE)

	const [open, setOpen] = useState(false)

	const inputRef = useRef<HTMLInputElement>(null)

	const monthDate = parse(month, 'yyyy-MM', new Date())
	const monthName = format(monthDate, 'MMMM')
	const chip = <GoalChip goal={goal} monthName={monthName} />
	const form = (
		<GoalForm
			goal={goal}
			monthName={monthName}
			previousMonthName={format(subMonths(monthDate, 1), 'MMMM')}
			inputRef={inputRef}
			onSave={(next) => {
				if (next !== goal) onGoalChange(next)
				setOpen(false)
			}}
			onCancel={() => setOpen(false)}
		/>
	)

	if (wide) {
		return (
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>{chip}</PopoverTrigger>
				<PopoverContent
					className="w-72"
					collisionPadding={16}
					onOpenAutoFocus={(event) => focusNumberUnlessTouch(event, inputRef)}
				>
					{form}
				</PopoverContent>
			</Popover>
		)
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>{chip}</DialogTrigger>
			<GoalSheet
				title={`Daily goal for ${monthName}`}
				onOpenAutoFocus={(event) => focusNumberUnlessTouch(event, inputRef)}
			>
				{form}
			</GoalSheet>
		</Dialog>
	)
}
