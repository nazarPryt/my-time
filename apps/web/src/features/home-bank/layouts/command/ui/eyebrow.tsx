import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

/** A small capitalised heading over a card's content. */
export function Eyebrow({
	children,
	className,
}: {
	children: ReactNode
	className?: string
}) {
	return (
		<h2
			className={cn(
				'text-[11px] font-semibold uppercase tracking-wider text-muted-foreground',
				className,
			)}
		>
			{children}
		</h2>
	)
}
