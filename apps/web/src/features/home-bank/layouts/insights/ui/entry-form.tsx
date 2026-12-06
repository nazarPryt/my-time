import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { useAccountTimeZone } from '@/shared/lib/account'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Field, FieldError, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/shared/ui/select'
import { todayIso } from '../../../lib/month'
import { useTransactionForm } from '../../../model/use-transaction-form'
import { KindToggle } from '../../../ui/kind-toggle'
import { NewCategoryField } from '../../../ui/new-category-field'
import { currencySymbol } from '../lib/money-parts'
import { INSIGHTS_TEST_IDS as I } from '../test-ids'
import { CategoryChips } from './category-chips'
import { DayChoice } from './day-choice'

const F = I.form

interface Props {
	/** Null adds a new one. */
	transaction: BankTransaction | null
	accounts: BankAccount[]
	categories: BankCategory[]
	onSaved: () => void
	onDelete: (transaction: BankTransaction) => void
}

function submitLabel(editing: boolean, kind: BankTransaction['kind']) {
	if (editing) return 'Save changes'
	return kind === 'income' ? 'Add income' : 'Add expense'
}

/** Kind, a big amount, category chips, account, day and note. */
export function EntryForm({
	transaction,
	accounts,
	categories,
	onSaved,
	onDelete,
}: Props) {
	const timeZone = useAccountTimeZone()

	const {
		form,
		kind,
		kindCategories,
		changeKind,
		selectCategory,
		onSubmit,
		error,
		submitting,
	} = useTransactionForm({ transaction, accounts, categories, onSaved })

	const [addingCategory, setAddingCategory] = useState(false)

	const { errors } = form.formState
	const accountId = form.watch('accountId')
	const currency = accounts.find((a) => a.id === accountId)?.currency ?? 'EUR'
	const today = todayIso(timeZone)

	return (
		<form onSubmit={onSubmit} className="space-y-4" noValidate>
			<KindToggle value={kind} onChange={changeKind} />

			<Field data-invalid={!!errors.amount}>
				<label
					className={cn(
						'flex h-15 items-center gap-1.5 rounded-xl border border-input px-3.5 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 dark:bg-input/30',
						errors.amount && 'border-destructive',
					)}
				>
					<span className="text-2xl text-muted-foreground">
						{currencySymbol(currency)}
					</span>
					<input
						data-testid={F.amount}
						aria-label="Amount"
						inputMode="decimal"
						placeholder="0.00"
						autoComplete="off"
						// biome-ignore lint/a11y/noAutofocus: the dialog opens to type an amount
						autoFocus
						aria-invalid={!!errors.amount}
						className="w-full min-w-0 bg-transparent text-3xl font-semibold tabular-nums outline-none placeholder:text-muted-foreground/50"
						{...form.register('amount')}
					/>
				</label>
				<FieldError errors={[errors.amount]} />
			</Field>

			<fieldset className="space-y-2">
				<legend className="mb-2 text-sm font-medium">Category</legend>
				<Controller
					control={form.control}
					name="categoryId"
					render={({ field }) => (
						<CategoryChips
							categories={kindCategories}
							value={field.value}
							invalid={!!errors.categoryId}
							adding={addingCategory}
							onChange={field.onChange}
							onNew={() => setAddingCategory(true)}
						/>
					)}
				/>
				{addingCategory && (
					<NewCategoryField
						kind={kind}
						onCreated={(category) => {
							selectCategory(category)
							setAddingCategory(false)
						}}
						onCancel={() => setAddingCategory(false)}
					/>
				)}
				<FieldError errors={[errors.categoryId]} />
			</fieldset>

			<Field data-invalid={!!errors.accountId}>
				<FieldLabel htmlFor="insights-account">Account</FieldLabel>
				<Controller
					control={form.control}
					name="accountId"
					render={({ field }) => (
						<Select value={field.value} onValueChange={field.onChange}>
							<SelectTrigger
								id="insights-account"
								data-testid={F.account}
								aria-invalid={!!errors.accountId}
								className="w-full"
							>
								<SelectValue placeholder="Choose an account" />
							</SelectTrigger>
							<SelectContent>
								{accounts.map((account) => (
									<SelectItem
										key={account.id}
										value={account.id}
										data-testid={F.accountOption(account.id)}
									>
										{account.name} · {account.currency}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					)}
				/>
				<FieldError errors={[errors.accountId]} />
			</Field>

			<fieldset className="space-y-2">
				<legend className="mb-2 text-sm font-medium">Day</legend>
				<Controller
					control={form.control}
					name="occurredOn"
					render={({ field }) => (
						<DayChoice
							value={field.value}
							today={today}
							invalid={!!errors.occurredOn}
							onChange={field.onChange}
						/>
					)}
				/>
				<FieldError errors={[errors.occurredOn]} />
			</fieldset>

			<Field data-invalid={!!errors.note}>
				<Input
					data-testid={F.note}
					aria-label="Note"
					placeholder="Note (optional)"
					autoComplete="off"
					aria-invalid={!!errors.note}
					{...form.register('note')}
				/>
				<FieldError errors={[errors.note]} />
			</Field>

			{error && (
				<p
					data-testid={F.error}
					role="alert"
					className="text-sm text-destructive"
				>
					{error}
				</p>
			)}

			<div className="flex gap-2 pt-1">
				{transaction && (
					<Button
						type="button"
						size="lg"
						variant="outline"
						data-testid={F.delete}
						onClick={() => onDelete(transaction)}
						className="flex-1"
					>
						<Trash2 />
						Delete
					</Button>
				)}
				<Button
					type="submit"
					size="lg"
					data-testid={F.submit}
					isLoading={submitting}
					className="flex-2"
				>
					{submitLabel(transaction !== null, kind)}
				</Button>
			</div>
		</form>
	)
}
