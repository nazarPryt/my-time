import type { BankAccount } from '@my-time/contracts'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/shared/ui/card'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { formatMoney } from '../../lib/format-money'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'

type Props = {
	account: BankAccount
	onRename: () => void
	onDelete: () => void
}

export function AccountCard({ account, onRename, onDelete }: Props) {
	return (
		<Card size="sm" data-testid={T.account(account.id)}>
			<CardHeader>
				<CardTitle data-testid={T.accountName} className="truncate">
					{account.name}
				</CardTitle>
				<CardDescription className="flex items-center gap-2">
					{account.currency}
					{account.isDefault && (
						<Badge data-testid={T.accountDefault} variant="secondary">
							Default
						</Badge>
					)}
				</CardDescription>
				<CardAction>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								variant="ghost"
								size="icon-sm"
								data-testid={T.accountMenu}
								aria-label={`Options for ${account.name}`}
							>
								<MoreHorizontal />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-auto">
							<DropdownMenuItem
								data-testid={T.accountRename}
								onSelect={onRename}
							>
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
				</CardAction>
			</CardHeader>
			<CardContent>
				<p
					data-testid={T.accountBalance}
					className={cn(
						'text-2xl font-semibold tracking-tight tabular-nums',
						account.balanceMinor < 0 && 'text-destructive',
					)}
				>
					{formatMoney(account.balanceMinor, account.currency)}
				</p>
			</CardContent>
		</Card>
	)
}
