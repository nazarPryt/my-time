import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/cn'

interface Props extends ComponentProps<'button'> {
	selected?: boolean
	/** A CSS colour for the dot before the label. */
	dot?: string
	dashed?: boolean
}

/** A small round toggle for a category or an account. */
export function Chip({
	selected = false,
	dot,
	dashed = false,
	className,
	children,
	...props
}: Props) {
	return (
		<button
			type="button"
			aria-pressed={dashed ? undefined : selected}
			className={cn(
				'inline-flex h-7 items-center gap-1.5 rounded-full border border-input px-2.5 text-xs whitespace-nowrap text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
				selected && 'border-blue-500/75 bg-blue-500/15 hover:bg-blue-500/20',
				dashed && 'border-dashed text-muted-foreground hover:text-foreground',
				className,
			)}
			{...props}
		>
			{dot && (
				<span
					aria-hidden
					className="size-2 shrink-0 rounded-full"
					style={{ background: dot }}
				/>
			)}
			{children}
		</button>
	)
}
