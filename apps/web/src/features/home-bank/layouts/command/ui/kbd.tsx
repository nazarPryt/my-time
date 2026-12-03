import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

/** A key to press, such as "/" or "Tab". */
export function Kbd({
	children,
	className,
}: {
	children: ReactNode
	className?: string
}) {
	return (
		<kbd
			className={cn(
				'inline-grid min-w-5 h-5 place-items-center rounded border border-border px-1 font-mono text-[11px] leading-none text-muted-foreground',
				className,
			)}
		>
			{children}
		</kbd>
	)
}
