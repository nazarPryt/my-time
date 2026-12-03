import type { BankAccount } from '@my-time/contracts'
import { MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/shared/lib/cn'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { formatMoney } from '../../../lib/format-money'
import { useDeleteActions } from '../../../model/use-delete-actions'
import type { AccountDialogTarget } from '../../../model/use-home-bank-dialogs'
import { AccountDialog } from '../../../ui/account-dialog'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { Eyebrow } from './eyebrow'

function AccountLine({
	account,
	onRename,
	onDelete,
}: {
	account: BankAccount
	onRename: () => void
	onDelete: () => void
}) {
	return (
		<li
			data-testid={T.account(account.id)}
			className="group flex items-center gap-2 py-1 text-[13.5px]"
		>
			<span className="flex min-w-0 flex-1 items-center gap-2">
				<span className="truncate">{account.name}</span>
				{account.isDefault && (
					<Badge variant="secondary" className="h-4.5 px-1.5 text-[10.5px]">
						Default
					</Badge>
				)}
			</span>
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
						size="icon-xs"
						data-testid={T.accountMenu}
						aria-label={`Options for ${account.name}`}
						className="-mr-1 text-muted-foreground"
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

/** Each account's balance; add, rename and delete accounts from here. */
export function AccountsCard({ accounts }: { accounts: BankAccount[] }) {
	const deletes = useDeleteActions()

	const [dialog, setDialog] = useState<AccountDialogTarget | null>(null)
	const [deleting, setDeleting] = useState<BankAccount | null>(null)

	return (
		<section
			data-testid={T.accounts}
			aria-label="Accounts"
			className="rounded-xl border border-border bg-card p-4"
		>
			<Eyebrow className="mb-1.5">Accounts</Eyebrow>
			<ul>
				{accounts.map((account) => (
					<AccountLine
						key={account.id}
						account={account}
						onRename={() => setDialog(account)}
						onDelete={() => setDeleting(account)}
					/>
				))}
			</ul>
			<Button
				variant="ghost"
				size="sm"
				data-testid={T.addAccount}
				onClick={() => setDialog('create')}
				className="mt-1.5 -ml-2.5 text-muted-foreground"
			>
				<Plus />
				New account
			</Button>
			{deletes.error && (
				<p
					data-testid={T.accountsError}
					role="alert"
					className="mt-2 text-sm text-destructive"
				>
					{deletes.error}
				</p>
			)}

			<AccountDialog target={dialog} onClose={() => setDialog(null)} />
			<ConfirmDialog
				open={deleting !== null}
				onOpenChange={(open) => !open && setDeleting(null)}
				title={`Delete ${deleting?.name ?? 'account'}?`}
				description="Only an account without transactions can be deleted."
				confirmLabel="Delete"
				variant="destructive"
				onConfirm={() => {
					if (deleting) deletes.deleteAccount(deleting.id)
				}}
			/>
		</section>
	)
}
