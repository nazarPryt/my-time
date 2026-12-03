import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	testId: string
	icon: LucideIcon
	label: string
	value: ReactNode
	detail: ReactNode
	valueClassName?: string
}

/** One figure of the hero: label, value and a line of context. */
export function KpiTile({
	testId,
	icon: Icon,
	label,
	value,
	detail,
	valueClassName,
}: Props) {
	return (
		<div
			data-testid={testId}
			className="min-w-0 rounded-xl border border-border bg-background/70 px-3.5 py-3 dark:bg-black/20"
		>
			<dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
				<Icon aria-hidden className="size-3.5 shrink-0" />
				{label}
			</dt>
			<dd
				data-testid={I.kpi.value}
				className={cn(
					'mt-0.5 min-w-0 truncate text-[17px] font-semibold tracking-[-0.01em] text-foreground sm:text-xl',
					valueClassName,
				)}
			>
				{value}
			</dd>
			<dd
				data-testid={I.kpi.detail}
				className="mt-px text-xs text-muted-foreground"
			>
				{detail}
			</dd>
		</div>
	)
}
