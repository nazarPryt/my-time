import type {
	BankAccount,
	BankCategory,
	BankTransaction,
} from '@my-time/contracts'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Controller } from 'react-hook-form'
import { useAccountTimeZone } from '@/shared/lib/account'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/shared/ui/select'
import { todayIso } from '../lib/month'
import { useTransactionForm } from '../model/use-transaction-form'
import { HOME_BANK_TEST_IDS } from '../test-ids'
import { KindToggle } from './kind-toggle'
import { NewCategoryField } from './new-category-field'

const T = HOME_BANK_TEST_IDS.transactionForm

type Props = {
	transaction: BankTransaction | null
	accounts: BankAccount[]
	categories: BankCategory[]
	onSaved: () => void
}

export function TransactionForm({
	transaction,
	accounts,
	categories,
	onSaved,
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

	return (
		<form onSubmit={onSubmit} className="space-y-4" noValidate>
			<KindToggle value={kind} onChange={changeKind} />

			<Field data-invalid={!!errors.amount}>
				<FieldLabel htmlFor="bank-amount">Amount</FieldLabel>
				<Input
					id="bank-amount"
					data-testid={T.amount}
					inputMode="decimal"
					placeholder="0.00"
					autoComplete="off"
					aria-invalid={!!errors.amount}
					className="text-base tabular-nums"
					{...form.register('amount')}
				/>
				<FieldError errors={[errors.amount]} />
			</Field>

			<Field data-invalid={!!errors.categoryId}>
				<div className="flex items-center justify-between">
					<FieldLabel htmlFor="bank-category">Category</FieldLabel>
					{!addingCategory && (
						<Button
							type="button"
							variant="link"
							size="xs"
							data-testid={T.newCategory}
							onClick={() => setAddingCategory(true)}
							className="h-auto px-0"
						>
							<Plus />
							New category
						</Button>
					)}
				</div>
				{addingCategory ? (
					<NewCategoryField
						kind={kind}
						onCreated={(category) => {
							selectCategory(category)
							setAddingCategory(false)
						}}
						onCancel={() => setAddingCategory(false)}
					/>
				) : (
					<Controller
						control={form.control}
						name="categoryId"
						render={({ field }) => (
							<Select value={field.value} onValueChange={field.onChange}>
								<SelectTrigger
									id="bank-category"
									data-testid={T.category}
									aria-invalid={!!errors.categoryId}
									className="w-full"
								>
									<SelectValue placeholder="Choose a category" />
								</SelectTrigger>
								<SelectContent>
									{kindCategories.map((category) => (
										<SelectItem
											key={category.id}
											value={category.id}
											data-testid={T.categoryOption(category.id)}
										>
											{category.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					/>
				)}
				<FieldError errors={[errors.categoryId]} />
			</Field>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field data-invalid={!!errors.accountId}>
					<FieldLabel htmlFor="bank-transaction-account">Account</FieldLabel>
					<Controller
						control={form.control}
						name="accountId"
						render={({ field }) => (
							<Select value={field.value} onValueChange={field.onChange}>
								<SelectTrigger
									id="bank-transaction-account"
									data-testid={T.account}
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
											data-testid={T.accountOption(account.id)}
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

				<Field data-invalid={!!errors.occurredOn}>
					<FieldLabel htmlFor="bank-date">Date</FieldLabel>
					<Controller
						control={form.control}
						name="occurredOn"
						render={({ field }) => (
							<DatePicker
								id="bank-date"
								data-testid={T.date}
								aria-invalid={!!errors.occurredOn}
								value={field.value}
								onChange={field.onChange}
								today={todayIso(timeZone)}
							/>
						)}
					/>
					<FieldError errors={[errors.occurredOn]} />
				</Field>
			</div>

			<Field data-invalid={!!errors.note}>
				<FieldLabel htmlFor="bank-note">
					Note{' '}
					<span className="text-muted-foreground font-normal">(optional)</span>
				</FieldLabel>
				<Input
					id="bank-note"
					data-testid={T.note}
					placeholder="e.g. weekly shop"
					autoComplete="off"
					aria-invalid={!!errors.note}
					{...form.register('note')}
				/>
				<FieldError errors={[errors.note]} />
			</Field>

			{error && (
				<p data-testid={T.error} className="text-sm text-destructive">
					{error}
				</p>
			)}

			<Button
				type="submit"
				data-testid={T.submit}
				isLoading={submitting}
				className="w-full"
			>
				{transaction ? 'Save changes' : 'Add transaction'}
			</Button>
		</form>
	)
}
