import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

/** A rounded choice in the composer; `on` marks the chosen one. */
export function chipClassName(on: boolean) {
	return cn(
		'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] whitespace-nowrap text-foreground transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
		on
			? 'border-sidebar-primary/75 bg-sidebar-primary/15'
			: 'border-input hover:bg-accent',
	)
}

type Props = ComponentProps<'button'> & { on?: boolean }

export function Chip({ on = false, className, ...props }: Props) {
	return (
		<button
			type="button"
			aria-pressed={on}
			className={cn(chipClassName(on), className)}
			{...props}
		/>
	)
}
