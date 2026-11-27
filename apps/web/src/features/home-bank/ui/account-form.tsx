import {
	type CreateBankAccountRequest,
	type Currency,
	HOME_BANK_CURRENCIES,
} from '@my-time/contracts'
import { Controller } from 'react-hook-form'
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
import type { ActionResult } from '../model/store'
import { useAccountForm } from '../model/use-account-form'
import { HOME_BANK_TEST_IDS } from '../test-ids'

const T = HOME_BANK_TEST_IDS.accountForm

type Props = {
	submitLabel: string
	onSave: (input: CreateBankAccountRequest) => Promise<ActionResult>
}

/** Name, currency and opening balance: the first-account card and the new-account dialog. */
export function AccountForm({ submitLabel, onSave }: Props) {
	const { form, onSubmit, error, submitting } = useAccountForm(onSave)
	const { errors } = form.formState

	return (
		<form onSubmit={onSubmit} className="space-y-4" noValidate>
			<Field data-invalid={!!errors.name}>
				<FieldLabel htmlFor="bank-account-name">Name</FieldLabel>
				<Input
					id="bank-account-name"
					data-testid={T.name}
					placeholder="e.g. Main card"
					autoComplete="off"
					aria-invalid={!!errors.name}
					{...form.register('name')}
				/>
				<FieldError errors={[errors.name]} />
			</Field>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field>
					<FieldLabel htmlFor="bank-account-currency">Currency</FieldLabel>
					<Controller
						control={form.control}
						name="currency"
						render={({ field }) => (
							<Select
								value={field.value}
								onValueChange={(value) => field.onChange(value as Currency)}
							>
								<SelectTrigger
									id="bank-account-currency"
									data-testid={T.currency}
									className="w-full"
								>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{HOME_BANK_CURRENCIES.map((currency) => (
										<SelectItem
											key={currency}
											value={currency}
											data-testid={T.currencyOption(currency)}
										>
											{currency}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						)}
					/>
				</Field>

				<Field data-invalid={!!errors.openingBalance}>
					<FieldLabel htmlFor="bank-account-opening-balance">
						Balance today
					</FieldLabel>
					<Input
						id="bank-account-opening-balance"
						data-testid={T.openingBalance}
						inputMode="decimal"
						placeholder="0.00"
						autoComplete="off"
						aria-invalid={!!errors.openingBalance}
						{...form.register('openingBalance')}
					/>
					<FieldError errors={[errors.openingBalance]} />
				</Field>
			</div>

			{error && (
				<p data-testid={T.error} className="text-sm text-destructive">
					{error}
				</p>
			)}

			<Button
				type="submit"
				data-testid={T.submit}
				isLoading={submitting}
				className="w-full sm:w-auto"
			>
				{submitLabel}
			</Button>
		</form>
	)
}
