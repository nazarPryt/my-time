import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

export type ChipTone = 'plain' | 'missing' | 'bad' | 'income' | 'expense'

const TONES: Record<ChipTone, string> = {
	plain: 'border-border bg-card text-foreground',
	missing: 'border-dashed border-border bg-transparent text-muted-foreground',
	bad: 'border-destructive/60 bg-destructive/10 text-destructive',
	income: 'border-border bg-card text-green-600 dark:text-green-400',
	expense: 'border-border bg-card text-orange-600 dark:text-orange-300',
}

interface Props {
	/** What the chip shows, such as "Amount"; none for the kind. */
	label?: string
	tone?: ChipTone
	testId: string
	children: ReactNode
}

/** One part of the line as read: a small label and its value. */
export function Chip({ label, tone = 'plain', testId, children }: Props) {
	return (
		<span
			data-testid={testId}
			data-tone={tone}
			className={cn(
				'inline-flex h-7.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-[13px]',
				TONES[tone],
			)}
		>
			{label && (
				<span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
					{label}
				</span>
			)}
			{children}
		</span>
	)
}

/** A quiet note inside a chip, such as "default". */
export function ChipHint({ children }: { children: ReactNode }) {
	return <span className="text-[11px] text-muted-foreground">{children}</span>
}
