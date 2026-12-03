import type { BankAccount } from '@my-time/contracts'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { formatMoney } from '../../../lib/format-money'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	account: BankAccount
	onRename: () => void
	onDelete: () => void
}

/** An account's name and balance, small enough for a row under the calendar. */
export function AccountMiniCard({ account, onRename, onDelete }: Props) {
	return (
		<div
			data-testid={C.accountCard(account.id)}
			className="min-w-0 rounded-xl border border-border bg-card py-2.5 pr-1.5 pl-3.5"
		>
			<div className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
				<span className="truncate">{account.name}</span>
				{account.isDefault && <Badge variant="secondary">Default</Badge>}
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							variant="ghost"
							size="icon-xs"
							data-testid={C.accountMenu}
							aria-label={`Options for ${account.name}`}
							className="ml-auto"
						>
							<MoreHorizontal />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end" className="w-auto">
						<DropdownMenuItem data-testid={C.accountRename} onSelect={onRename}>
							<Pencil />
							Rename
						</DropdownMenuItem>
						<DropdownMenuItem
							data-testid={C.accountDelete}
							variant="destructive"
							onSelect={onDelete}
						>
							<Trash2 />
							Delete
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			<p
				className={cn(
					'truncate text-base font-semibold tabular-nums @2xl/cal:text-lg',
					account.balanceMinor < 0 && 'text-destructive',
				)}
			>
				{formatMoney(account.balanceMinor, account.currency)}
			</p>
		</div>
	)
}
