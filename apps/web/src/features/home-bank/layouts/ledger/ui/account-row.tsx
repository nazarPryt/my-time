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
import { accountIcon } from '../lib/account-icon'
import { LEDGER_TEST_IDS as T } from '../test-ids'

type Props = {
	account: BankAccount
	onRename: () => void
	onDelete: () => void
}

export function AccountRow({ account, onRename, onDelete }: Props) {
	const Icon = accountIcon(account.name)

	return (
		<li
			data-testid={T.accountRow(account.id)}
			className="group flex items-center gap-2.5 rounded-[10px] py-2 pr-1.5 pl-3 hover:bg-foreground/[0.035]"
		>
			<span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-muted text-muted-foreground">
				<Icon className="size-4" />
			</span>
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-1.5 font-medium">
					<span className="truncate">{account.name}</span>
					{account.isDefault && <Badge variant="secondary">Default</Badge>}
				</div>
				<div className="text-xs text-muted-foreground">{account.currency}</div>
			</div>
			<span
				data-testid={T.accountBalance}
				className={cn(
					'font-semibold tabular-nums',
					account.balanceMinor < 0 && 'text-destructive',
				)}
			>
				{formatMoney(account.balanceMinor, account.currency)}
			</span>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						variant="ghost"
						size="icon-sm"
						data-testid={T.accountMenu}
						aria-label={`Options for ${account.name}`}
						className="size-7 text-muted-foreground focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100"
					>
						<MoreHorizontal />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-auto">
					<DropdownMenuItem data-testid={T.accountRename} onSelect={onRename}>
						<Pencil />
						Rename
					</DropdownMenuItem>
					<DropdownMenuItem
						data-testid={T.accountDelete}
						variant="destructive"
						onSelect={onDelete}
					>
						<Trash2 />
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</li>
	)
}
