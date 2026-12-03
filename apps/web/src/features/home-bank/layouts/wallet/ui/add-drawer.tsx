import type {
	BankAccount,
	BankCategory,
	BankTransaction,
	BankTransactionKind,
} from '@my-time/contracts'
import { Trash2, X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { type ClipboardEvent, type KeyboardEvent, useRef } from 'react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetOverlay, SheetPortal } from '@/shared/ui/sheet'
import { amountFromText, amountKeyOf } from '../lib/amount-input'
import type { DrawerTarget } from '../lib/draft'
import { useTransactionDraft } from '../model/use-transaction-draft'
import type { WalletDrawer } from '../model/use-wallet-drawer'
import { WALLET_TEST_IDS as W } from '../test-ids'
import { AmountDisplay } from './amount-display'
import { CategoryGrid } from './category-grid'
import { Chip } from './chip'
import { DayAndNote } from './day-and-note'
import { Keypad } from './keypad'
import { KindSwitch } from './kind-switch'

type ContentProps = {
	target: DrawerTarget
	accounts: BankAccount[]
	categories: BankCategory[]
	accountId: string | null
	onSaved: (day: string) => void
	onDelete: (transaction: BankTransaction, what: string) => void
}

/** Typing into a field (note, new category, date) is not typing the amount. */
function isTextField(target: EventTarget): boolean {
	return (
		target instanceof HTMLInputElement ||
		target instanceof HTMLTextAreaElement ||
		(target instanceof HTMLElement && target.isContentEditable)
	)
}

function title(editing: boolean, kind: BankTransactionKind): string {
	if (editing) return 'Edit transaction'
	return kind === 'income' ? 'Add income' : 'Add expense'
}

function DrawerFooter({
	editing,
	kind,
	saving,
	onDelete,
}: {
	editing: boolean
	kind: BankTransactionKind
	saving: boolean
	onDelete: () => void
}) {
	if (editing) {
		return (
			<div className="flex gap-2">
				<Button
					type="button"
					variant="outline"
					size="icon-lg"
					data-testid={W.deleteTransaction}
					aria-label="Delete transaction"
					onClick={onDelete}
					className="size-11 rounded-[10px]"
				>
					<Trash2 />
				</Button>
				<Button
					type="submit"
					data-testid={W.save}
					isLoading={saving}
					className="h-11 flex-1 rounded-[10px] text-[15px]"
				>
					Save changes
				</Button>
			</div>
		)
	}

	return (
		<Button
			type="submit"
			data-testid={W.save}
			isLoading={saving}
			className={cn(
				'h-11 w-full rounded-[10px] text-[15px]',
				kind === 'income' && 'bg-green-700 text-white hover:bg-green-700/85',
			)}
		>
			{title(false, kind)}
		</Button>
	)
}

function DrawerContent({
	target,
	accounts,
	categories,
	accountId,
	onSaved,
	onDelete,
}: ContentProps) {
	const draft = useTransactionDraft({
		target,
		accounts,
		categories,
		accountId,
		onSaved,
		onDelete,
	})

	const contentRef = useRef<HTMLDivElement>(null)

	const { draft: values } = draft
	const editing = draft.editing !== null

	/** Digits, a point and backspace go to the amount from anywhere but a text field; Enter saves. */
	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		if (event.altKey || event.ctrlKey || event.metaKey) return
		if (isTextField(event.target)) return
		if (event.key === 'Enter' && event.target === contentRef.current) {
			event.preventDefault()
			draft.submit()
			return
		}
		const key = amountKeyOf(event.key)
		if (!key) return
		event.preventDefault()
		draft.press(key)
	}

	function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
		if (isTextField(event.target)) return
		const amount = amountFromText(event.clipboardData.getData('text'))
		if (amount === null) return
		event.preventDefault()
		draft.change({ amount })
	}

	return (
		<DialogPrimitive.Content
			ref={contentRef}
			data-testid={W.drawer}
			aria-describedby={undefined}
			onOpenAutoFocus={(event) => {
				// Focus the drawer itself: typing goes to the amount, and a phone keeps its keyboard down.
				event.preventDefault()
				contentRef.current?.focus()
			}}
			onKeyDown={handleKeyDown}
			onPaste={handlePaste}
			className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[20px] border-t border-border bg-popover text-popover-foreground shadow-[0_-30px_80px_rgb(0_0_0/0.45)] duration-250 outline-none data-open:animate-in data-closed:animate-out max-md:data-open:slide-in-from-bottom max-md:data-closed:slide-out-to-bottom md:inset-x-auto md:inset-y-0 md:right-0 md:max-h-none md:w-[420px] md:rounded-none md:border-t-0 md:border-l md:data-open:slide-in-from-right md:data-closed:slide-out-to-right"
		>
			<DialogPrimitive.Title className="sr-only">
				{title(editing, values.kind)}
			</DialogPrimitive.Title>
			<div
				aria-hidden
				className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-input md:hidden"
			/>
			<form
				noValidate
				onSubmit={(event) => {
					event.preventDefault()
					draft.submit()
				}}
				className="flex min-h-0 flex-1 flex-col"
			>
				<div className="flex items-center justify-between gap-3 px-5 pt-3 md:pt-[18px]">
					<KindSwitch value={values.kind} onChange={draft.changeKind} />
					<DialogPrimitive.Close asChild>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							data-testid={W.close}
							aria-label="Close"
						>
							<X />
						</Button>
					</DialogPrimitive.Close>
				</div>

				<div className="min-h-0 flex-1 overflow-y-auto px-5 pt-3.5 pb-2 md:pb-5">
					<AmountDisplay
						kind={values.kind}
						amount={values.amount}
						currency={draft.currency}
					/>
					<p
						data-testid={W.problem}
						role="alert"
						className="min-h-4 text-center text-xs text-destructive"
					>
						{draft.problem}
					</p>
					<fieldset className="mt-1 mb-4 flex flex-wrap justify-center gap-1.5">
						<legend className="sr-only">Account</legend>
						{accounts.map((account) => (
							<Chip
								key={account.id}
								data-testid={W.account(account.id)}
								aria-pressed={account.id === values.accountId}
								onClick={() => draft.change({ accountId: account.id })}
							>
								{account.name}
							</Chip>
						))}
					</fieldset>
					<CategoryGrid
						kind={values.kind}
						categories={draft.kindCategories}
						value={values.categoryId}
						onChange={(category) => draft.change({ categoryId: category.id })}
					/>
					<DayAndNote
						day={values.day}
						note={values.note}
						onDayChange={(day) => draft.change({ day })}
						onNoteChange={(note) => draft.change({ note })}
					/>
					<Keypad onPress={draft.press} />
				</div>

				<div className="border-t border-border px-5 pt-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
					<DrawerFooter
						editing={editing}
						kind={values.kind}
						saving={draft.saving}
						onDelete={draft.remove}
					/>
				</div>
			</form>
		</DialogPrimitive.Content>
	)
}

type Props = Omit<ContentProps, 'target'> & { drawer: WalletDrawer }

/** Adds or edits an entry: from the right on a computer, from the bottom on a phone. */
export function AddDrawer({ drawer, ...content }: Props) {
	return (
		<Sheet
			open={drawer.open}
			onOpenChange={(open) => {
				if (!open) drawer.close()
			}}
		>
			<SheetPortal>
				{/* Below the drawer: Radix portals the overlay and the drawer separately, in either order. */}
				<SheetOverlay className="z-40 bg-black/50 backdrop-blur-[3px]" />
				{drawer.target && (
					<DrawerContent
						key={drawer.openings}
						target={drawer.target}
						{...content}
					/>
				)}
			</SheetPortal>
		</Sheet>
	)
}
