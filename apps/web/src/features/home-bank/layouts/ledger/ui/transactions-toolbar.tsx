import { Search } from 'lucide-react'
import { Input } from '@/shared/ui/input'
import type { KindFilter as Kind } from '../lib/filter-transactions'
import { LEDGER_TEST_IDS as T } from '../test-ids'
import { KindFilter } from './kind-filter'

type Props = {
	count: number | null
	query: string
	kind: Kind
	onQuery: (query: string) => void
	onKind: (kind: Kind) => void
}

export function TransactionsToolbar({
	count,
	query,
	kind,
	onQuery,
	onKind,
}: Props) {
	return (
		<div className="flex items-center gap-2.5 border-b border-border py-3 pr-3.5 pl-4 lg:pl-[18px]">
			<h2 className="text-sm font-semibold">Transactions</h2>
			{count !== null && (
				<span
					data-testid={T.count}
					className="text-[13px] text-muted-foreground tabular-nums"
				>
					{count}
				</span>
			)}
			<div className="ml-auto flex min-w-0 items-center gap-2.5">
				<div className="relative hidden min-w-0 md:block">
					<Search
						aria-hidden
						className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
					/>
					<Input
						type="search"
						data-testid={T.search}
						aria-label="Search transactions"
						placeholder="Search notes, categories…"
						value={query}
						onChange={(event) => onQuery(event.target.value)}
						className="h-8 w-40 pl-8 text-[13px] md:text-[13px] xl:w-56"
					/>
				</div>
				<KindFilter value={kind} onChange={onKind} />
			</div>
		</div>
	)
}
