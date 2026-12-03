import { cn } from '@/shared/lib/cn'

/** One figure of the month summary: a label and an amount. */
export function MonthTotal({
	label,
	value,
	testId,
	className,
}: {
	label: string
	value: string
	testId: string
	className?: string
}) {
	return (
		<div className="min-w-0">
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd
				data-testid={testId}
				className={cn(
					'mt-1 text-sm sm:text-base font-semibold tabular-nums truncate',
					className,
				)}
			>
				{value}
			</dd>
		</div>
	)
}
