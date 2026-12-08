import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

/** Round choice chip; `aria-pressed` marks the chosen one. */
export const CHIP_CLASS =
	'inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-input px-3 text-[13px] text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50'

/** The chosen look, for a chip that isn't a pressed button (the date picker). */
export const CHIP_ON_CLASS = 'border-sidebar-primary/75 bg-sidebar-primary/15'

export function Chip({ className, ...props }: ComponentProps<'button'>) {
	return (
		<button
			type="button"
			className={cn(
				CHIP_CLASS,
				'aria-pressed:border-sidebar-primary/75 aria-pressed:bg-sidebar-primary/15',
				className,
			)}
			{...props}
		/>
	)
}
