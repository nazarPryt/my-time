import { Minus, Plus } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { useHoldRepeat } from './use-hold-repeat'

const SIZES = {
	default: 'h-11 text-xl md:text-xl',
	lg: 'h-14 text-3xl md:text-3xl',
} as const

const STEP_BUTTON =
	'size-11 shrink-0 rounded-full touch-manipulation select-none [-webkit-touch-callout:none]'

interface NumberStepperProps
	extends Omit<
		ComponentProps<'input'>,
		'value' | 'onChange' | 'type' | 'size' | 'min' | 'max' | 'step'
	> {
	/** What's in the field, as typed. */
	value: string
	onValueChange: (value: string) => void
	/** What the buttons step from: the typed number, or a fallback while it isn't one. */
	current: number
	min: number
	max: number
	/** The number one press away from `current`. */
	step: (current: number, direction: 1 | -1) => number
	/** What the buttons say to a screen reader: "1 fewer", "1 more". */
	labels: { decrease: string; increase: string }
	testIds?: { decrease: string; increase: string }
	size?: keyof typeof SIZES
}

/**
 * A number to tap rather than type: − and + around it, held to keep going.
 * Tapping the number itself still opens the numeric keypad.
 */
export function NumberStepper({
	value,
	onValueChange,
	current,
	min,
	max,
	step,
	labels,
	testIds,
	size = 'default',
	className,
	...inputProps
}: NumberStepperProps) {
	const decrease = useHoldRepeat(() => onValueChange(String(step(current, -1))))
	const increase = useHoldRepeat(() => onValueChange(String(step(current, 1))))

	return (
		<div className="flex min-w-0 items-center gap-2">
			<Button
				data-testid={testIds?.decrease}
				type="button"
				variant="outline"
				aria-label={labels.decrease}
				disabled={current <= min}
				className={STEP_BUTTON}
				{...decrease}
			>
				<Minus aria-hidden />
			</Button>
			<Input
				type="text"
				inputMode="numeric"
				pattern="[0-9]*"
				autoComplete="off"
				value={value}
				onChange={(event) => onValueChange(event.target.value)}
				className={cn(
					'min-w-0 flex-1 rounded-xl px-1 text-center font-bold tabular-nums',
					SIZES[size],
					className,
				)}
				{...inputProps}
			/>
			<Button
				data-testid={testIds?.increase}
				type="button"
				variant="outline"
				aria-label={labels.increase}
				disabled={current >= max}
				className={STEP_BUTTON}
				{...increase}
			>
				<Plus aria-hidden />
			</Button>
		</div>
	)
}
