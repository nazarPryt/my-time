import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { Plus, Trash2 } from 'lucide-react'
import type { FormEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
	InputGroupText,
} from '@/shared/ui/input-group'
import { useTransactionForm } from '../../../model/use-transaction-form'
import { addTitle } from '../lib/calendar-days'
import { currencySymbol } from '../lib/cell-money'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { AccountChips } from './account-chips'
import { CategoryChips } from './category-chips'
import { KindSwitch } from './kind-switch'

/** The amount field's id, so "Add for today" and a picked entry can focus it. */
export const DAY_FORM_AMOUNT_ID = 'home-bank-calendar-amount'

interface Props {
	day: string
	today: string
	/** Null adds to `day`; an entry edits it. */
	transaction: BankTransaction | null
	accounts: BankAccount[]
	categories: BankCategory[]
	deleting: boolean
	/** An edit was saved or cancelled. */
	onDone: () => void
	onDelete: (transaction: BankTransaction) => void
}

function FieldMessage({
	id,
	testId,
	children,
}: {
	id?: string
	testId?: string
	children?: string
}) {
	if (!children) return null
	return (
		<p id={id} data-testid={testId} className="text-xs text-destructive">
			{children}
		</p>
	)
}

function FormActions({
	transaction,
	kind,
	submitting,
	deleting,
	onDelete,
}: {
	transaction: BankTransaction | null
	kind: string
	submitting: boolean
	deleting: boolean
	onDelete: (transaction: BankTransaction) => void
}) {
	if (!transaction) {
		return (
			<Button
				type="submit"
				data-testid={C.submit}
				isLoading={submitting}
				className="w-full"
			>
				<Plus />
				Add {kind}
			</Button>
		)
	}

	return (
		<div className="flex gap-2">
			<Button
				type="button"
				variant="outline"
				data-testid={C.delete}
				disabled={deleting || submitting}
				onClick={() => onDelete(transaction)}
				className="flex-1"
			>
				<Trash2 />
				Delete
			</Button>
			<Button
				type="submit"
				data-testid={C.submit}
				isLoading={submitting}
				className="flex-1"
			>
				Save
			</Button>
		</div>
	)
}

/** Adds to the picked day, or edits the picked entry, without leaving the panel. */
export function DayForm({
	day,
	today,
	transaction,
	accounts,
	categories,
	deleting,
	onDone,
	onDelete,
}: Props) {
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

	const { errors } = form.formState
	const accountId = form.watch('accountId')
	const categoryId = form.watch('categoryId')
	const account = accounts.find((a) => a.id === accountId)

	/** An edit closes; an added entry clears the form for the next one, keeping the kind and account. */
	function onSaved() {
		if (transaction) return onDone()
		form.reset({
			kind: form.getValues('kind'),
			amount: '',
			categoryId: '',
			accountId: form.getValues('accountId'),
			occurredOn: day,
			note: '',
		})
	}

	function submit(event: FormEvent<HTMLFormElement>) {
		// A new entry goes on the day picked now; an edit keeps its own date.
		if (!transaction) form.setValue('occurredOn', day)
		void onSubmit(event)
	}

	return (
		<form
			data-testid={C.form}
			aria-label={transaction ? 'Edit transaction' : addTitle(day, today)}
			onSubmit={submit}
			noValidate
			className="space-y-2.5 border-t border-border bg-background/50 px-4 pt-3.5 pb-4"
		>
			<div className="flex min-h-6 items-center justify-between gap-2">
				<h3
					data-testid={C.formTitle}
					className="text-xs font-semibold text-muted-foreground"
				>
					{transaction ? 'Edit transaction' : addTitle(day, today)}
				</h3>
				{transaction && (
					<Button
						type="button"
						variant="ghost"
						size="xs"
						data-testid={C.cancel}
						onClick={onDone}
					>
						Cancel
					</Button>
				)}
			</div>

			<KindSwitch value={kind} onChange={changeKind} />

			<div className="space-y-1">
				<InputGroup className="h-10">
					<InputGroupAddon>
						<InputGroupText>
							{account ? currencySymbol(account.currency) : ''}
						</InputGroupText>
					</InputGroupAddon>
					<InputGroupInput
						id={DAY_FORM_AMOUNT_ID}
						data-testid={C.amount}
						aria-label="Amount"
						inputMode="decimal"
						placeholder="0.00"
						autoComplete="off"
						aria-invalid={!!errors.amount}
						aria-describedby={
							errors.amount ? `${DAY_FORM_AMOUNT_ID}-error` : undefined
						}
						className="text-base font-semibold tabular-nums"
						{...form.register('amount')}
					/>
				</InputGroup>
				<FieldMessage id={`${DAY_FORM_AMOUNT_ID}-error`} testId={C.amountError}>
					{errors.amount?.message}
				</FieldMessage>
			</div>

			<CategoryChips
				key={kind}
				kind={kind}
				categories={kindCategories}
				value={categoryId}
				error={errors.categoryId?.message}
				onChange={selectCategory}
			/>

			<AccountChips
				accounts={accounts}
				value={accountId}
				onChange={(next) =>
					form.setValue('accountId', next.id, { shouldValidate: true })
				}
			/>
			<FieldMessage>{errors.accountId?.message}</FieldMessage>

			<div className="space-y-1">
				<Input
					data-testid={C.note}
					aria-label="Note"
					placeholder="Note (optional)"
					autoComplete="off"
					aria-invalid={!!errors.note}
					{...form.register('note')}
				/>
				<FieldMessage>{errors.note?.message}</FieldMessage>
			</div>

			<FieldMessage testId={C.formError}>{error ?? undefined}</FieldMessage>

			<FormActions
				transaction={transaction}
				kind={kind}
				submitting={submitting}
				deleting={deleting}
				onDelete={onDelete}
			/>
		</form>
	)
}
