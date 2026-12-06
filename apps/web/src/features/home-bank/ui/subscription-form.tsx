import {
	BANK_SUBSCRIPTION_UNITS,
	type BankAccount,
	type BankCategory,
} from '@my-time/contracts'
import { Controller } from 'react-hook-form'
import { useAccountTimeZone } from '@/shared/lib/account'
import { Button } from '@/shared/ui/button'
import { DatePicker } from '@/shared/ui/date-picker'
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/shared/ui/select'
import { todayIso } from '../lib/month'
import { unitName } from '../lib/subscription-labels'
import {
	NO_CATEGORY,
	type SubscriptionFormTarget,
	useSubscriptionForm,
} from '../model/use-subscription-form'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.subscriptionForm

const SUBMIT_LABELS: Record<SubscriptionFormTarget['mode'], string> = {
	add: 'Add subscription',
	edit: 'Save changes',
	restart: 'Restart subscription',
}

/** A new subscription asks when it starts; an existing one, when it charges next. */
const DATE_LABELS: Record<SubscriptionFormTarget['mode'], string> = {
	add: 'First charge on',
	edit: 'Next charge on',
	restart: 'Next charge on',
}

type Props = {
	target: SubscriptionFormTarget
	accounts: BankAccount[]
	categories: BankCategory[]
	onSaved: () => void
}

/** Add, edit or restart a subscription; modelled on the transaction form. */
export function SubscriptionForm({
	target,
	accounts,
	categories,
	onSaved,
}: Props) {
	const timeZone = useAccountTimeZone()

	const { form, currency, changeAccount, onSubmit, error, submitting } =
		useSubscriptionForm({ target, accounts, onSaved })

	const { errors } = form.formState
	const every = Number(form.watch('every')) || 1
	const expenseCategories = categories.filter((c) => c.kind === 'expense')
	const today = todayIso(timeZone)

	return (
		<form onSubmit={onSubmit} className="space-y-4" noValidate>
			<Field data-invalid={!!errors.name}>
				<FieldLabel htmlFor="bank-subscription-name">Name</FieldLabel>
				<Input
					id="bank-subscription-name"
					data-testid={T.name}
					placeholder="e.g. Internet"
					autoComplete="off"
					aria-invalid={!!errors.name}
					{...form.register('name')}
				/>
				<FieldError errors={[errors.name]} />
			</Field>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field data-invalid={!!errors.amount}>
					<FieldLabel htmlFor="bank-subscription-amount">
						Amount{' '}
						{currency && (
							<span
								data-testid={T.currency}
								className="font-normal text-muted-foreground"
							>
								({currency})
							</span>
						)}
					</FieldLabel>
					<Input
						id="bank-subscription-amount"
						data-testid={T.amount}
						inputMode="decimal"
						placeholder="0.00"
						autoComplete="off"
						aria-invalid={!!errors.amount}
						className="tabular-nums"
						{...form.register('amount')}
					/>
					<FieldError errors={[errors.amount]} />
				</Field>

				<Field data-invalid={!!errors.accountId}>
					<FieldLabel htmlFor="bank-subscription-account">Account</FieldLabel>
					<Controller
						control={form.control}
						name="accountId"
						render={({ field }) => (
							<Select value={field.value} onValueChange={changeAccount}>
								<SelectTrigger
									id="bank-subscription-account"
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
			</div>

			<Field>
				<FieldLabel htmlFor="bank-subscription-category">
					Category{' '}
					<span className="font-normal text-muted-foreground">(optional)</span>
				</FieldLabel>
				<Controller
					control={form.control}
					name="categoryId"
					render={({ field }) => (
						<Select value={field.value} onValueChange={field.onChange}>
							<SelectTrigger
								id="bank-subscription-category"
								data-testid={T.category}
								className="w-full"
							>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem
									value={NO_CATEGORY}
									data-testid={T.categoryOption(NO_CATEGORY)}
								>
									No category
								</SelectItem>
								{expenseCategories.map((category) => (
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
			</Field>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field data-invalid={!!errors.every}>
					<FieldLabel htmlFor="bank-subscription-every">
						Repeats every
					</FieldLabel>
					<div className="flex gap-2">
						<Input
							id="bank-subscription-every"
							data-testid={T.every}
							inputMode="numeric"
							autoComplete="off"
							aria-invalid={!!errors.every}
							className="w-20 tabular-nums"
							{...form.register('every')}
						/>
						<Controller
							control={form.control}
							name="unit"
							render={({ field }) => (
								<Select value={field.value} onValueChange={field.onChange}>
									<SelectTrigger
										data-testid={T.unit}
										aria-label="Unit"
										className="flex-1"
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{BANK_SUBSCRIPTION_UNITS.map((unit) => (
											<SelectItem
												key={unit}
												value={unit}
												data-testid={T.unitOption(unit)}
											>
												{unitName(unit, every)}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							)}
						/>
					</div>
					<FieldError errors={[errors.every]} />
				</Field>

				<Field data-invalid={!!errors.nextDueOn}>
					<FieldLabel htmlFor="bank-subscription-next-due">
						{DATE_LABELS[target.mode]}
					</FieldLabel>
					<Controller
						control={form.control}
						name="nextDueOn"
						render={({ field }) => (
							<DatePicker
								id="bank-subscription-next-due"
								data-testid={T.nextDueOn}
								aria-invalid={!!errors.nextDueOn}
								value={field.value}
								onChange={field.onChange}
								min={today}
								today={today}
							/>
						)}
					/>
					<FieldDescription>Repeats from this day.</FieldDescription>
					<FieldError errors={[errors.nextDueOn]} />
				</Field>
			</div>

			{error && (
				<p
					data-testid={T.error}
					role="alert"
					className="text-sm text-destructive"
				>
					{error}
				</p>
			)}

			<Button
				type="submit"
				data-testid={T.submit}
				isLoading={submitting}
				className="w-full"
			>
				{SUBMIT_LABELS[target.mode]}
			</Button>
		</form>
	)
}
