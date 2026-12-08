import { X } from 'lucide-react'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	testId: string
	label: string
	/** Read out by the clear button: "Show every category". */
	clearLabel: string
	onClear: () => void
}

/** An active filter over the list, with a button that drops it. */
export function FilterChip({ testId, label, clearLabel, onClear }: Props) {
	return (
		<span
			data-testid={testId}
			className="inline-flex h-6.5 max-w-full items-center gap-1.5 rounded-full border border-primary/50 bg-primary/12 pr-1 pl-2.5 text-[12.5px] text-foreground dark:bg-primary/25"
		>
			<span className="truncate">{label}</span>
			<button
				type="button"
				data-testid={I.clearFilter}
				aria-label={clearLabel}
				onClick={onClear}
				className="grid size-5 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
			>
				<X className="size-3" />
			</button>
		</span>
	)
}
