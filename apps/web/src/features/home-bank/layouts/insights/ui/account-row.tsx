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
import { INSIGHTS_TEST_IDS as I } from '../test-ids'

interface Props {
	account: BankAccount
	/** Its part of the main currency's total, 0–1; null draws no bar. */
	share: number | null
	onRename: () => void
	onDelete: () => void
}

export function AccountRow({ account, share, onRename, onDelete }: Props) {
	return (
		<li
			data-testid={I.account(account.id)}
			className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-1.5 gap-y-1.5 rounded-[9px] py-1.5 pr-0.5 pl-2.5 hover:bg-muted/40"
		>
			<span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-foreground">
				<span className="truncate">{account.name}</span>
				{account.isDefault && <Badge variant="secondary">Default</Badge>}
			</span>
			<span
				data-testid={I.accountBalance}
				className={cn(
					'text-sm font-semibold tabular-nums text-foreground',
					account.balanceMinor < 0 && 'text-destructive',
				)}
			>
				{formatMoney(account.balanceMinor, account.currency)}
			</span>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						variant="ghost"
						size="icon-xs"
						data-testid={I.accountMenu}
						aria-label={`Options for ${account.name}`}
						className="text-muted-foreground"
					>
						<MoreHorizontal />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-auto">
					<DropdownMenuItem data-testid={I.accountRename} onSelect={onRename}>
						<Pencil />
						Rename
					</DropdownMenuItem>
					<DropdownMenuItem
						data-testid={I.accountDelete}
						variant="destructive"
						onSelect={onDelete}
					>
						<Trash2 />
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			{share !== null && (
				<span
					aria-hidden
					className="col-span-2 h-[3px] overflow-hidden rounded-full bg-muted"
				>
					<span
						className="block h-full min-w-[2%] rounded-full bg-chart-2/70"
						style={{ width: `${share * 100}%` }}
					/>
				</span>
			)}
		</li>
	)
}
