import { cn } from '@/shared/lib/cn'
import type { KindFilter as Kind } from '../lib/filter-transactions'
import { LEDGER_TEST_IDS as T } from '../test-ids'

const OPTIONS: { kind: Kind; label: string }[] = [
	{ kind: 'all', label: 'All' },
	{ kind: 'expense', label: 'Out' },
	{ kind: 'income', label: 'In' },
]

type Props = {
	value: Kind
	onChange: (kind: Kind) => void
}

export function KindFilter({ value, onChange }: Props) {
	return (
		<fieldset className="flex shrink-0 gap-0.5 rounded-lg bg-muted p-[3px]">
			<legend className="sr-only">Show</legend>
			{OPTIONS.map(({ kind, label }) => (
				<button
					key={kind}
					type="button"
					aria-pressed={kind === value}
					data-testid={T.filter(kind)}
					onClick={() => onChange(kind)}
					className={cn(
						'h-[26px] rounded-md px-2.5 text-[12.5px] font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
						kind === value
							? 'bg-background text-foreground'
							: 'text-muted-foreground hover:text-foreground',
					)}
				>
					{label}
				</button>
			))}
		</fieldset>
	)
}
