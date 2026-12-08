import { zodResolver } from '@hookform/resolvers/zod'
import {
	BANK_TRANSACTION_NOTE_MAX,
	type BankAccount,
	type BankCategory,
	type BankTransaction,
	type BankTransactionKind,
	BankTransactionKindSchema,
	formatMinorAsAmount,
	parseAmountToMinor,
} from '@my-time/contracts'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useAccountTimeZone } from '@/shared/lib/account'
import { todayIso } from '../lib/month'
import { ERRORS } from './error-messages'
import { useSaveTransaction } from './use-home-bank-mutations'

const TransactionFormSchema = z.object({
	kind: BankTransactionKindSchema,
	amount: z
		.string()
		.refine(
			(value) => (parseAmountToMinor(value) ?? 0) > 0,
			'Enter an amount above 0, like 12.50',
		),
	categoryId: z.string().min(1, 'Choose a category'),
	accountId: z.string().min(1, 'Choose an account'),
	occurredOn: z.iso.date('Choose a date'),
	note: z
		.string()
		.trim()
		.max(
			BANK_TRANSACTION_NOTE_MAX,
			`Use at most ${BANK_TRANSACTION_NOTE_MAX} characters`,
		),
})
type TransactionFormValues = z.infer<typeof TransactionFormSchema>

type Options = {
	/** Null adds a new transaction. */
	transaction: BankTransaction | null
	accounts: BankAccount[]
	categories: BankCategory[]
	onSaved: () => void
}

function initialValues(
	transaction: BankTransaction | null,
	accounts: BankAccount[],
	today: string,
): TransactionFormValues {
	if (transaction)
		return {
			kind: transaction.kind,
			amount: formatMinorAsAmount(transaction.amountMinor),
			categoryId: transaction.categoryId ?? '',
			accountId: transaction.accountId,
			occurredOn: transaction.occurredOn,
			note: transaction.note ?? '',
		}
	const defaultAccount = accounts.find((a) => a.isDefault) ?? accounts[0]
	return {
		kind: 'expense',
		amount: '',
		categoryId: '',
		accountId: defaultAccount?.id ?? '',
		occurredOn: today,
		note: '',
	}
}

export function useTransactionForm({
	transaction,
	accounts,
	categories,
	onSaved,
}: Options) {
	const saveTransaction = useSaveTransaction()
	const timeZone = useAccountTimeZone()
	const form = useForm<TransactionFormValues>({
		resolver: zodResolver(TransactionFormSchema),
		defaultValues: initialValues(transaction, accounts, todayIso(timeZone)),
	})

	const kind = form.watch('kind')

	/** A category belongs to one kind, so switching kind drops a mismatched one. */
	function changeKind(next: BankTransactionKind) {
		form.setValue('kind', next)
		const category = categories.find(
			(c) => c.id === form.getValues('categoryId'),
		)
		if (category && category.kind !== next) form.setValue('categoryId', '')
	}

	/** A category made from this form is chosen right away. */
	function selectCategory(category: BankCategory) {
		form.setValue('categoryId', category.id, { shouldValidate: true })
	}

	const onSubmit = form.handleSubmit((values) => {
		const body = {
			kind: values.kind,
			amountMinor: parseAmountToMinor(values.amount) ?? 0,
			categoryId: values.categoryId,
			accountId: values.accountId,
			occurredOn: values.occurredOn,
			note: values.note || null,
		}
		saveTransaction.mutate(
			{ id: transaction?.id ?? null, body },
			{ onSuccess: onSaved },
		)
	})

	const { error } = saveTransaction

	return {
		form,
		kind,
		kindCategories: categories.filter((c) => c.kind === kind),
		changeKind,
		selectCategory,
		onSubmit,
		error:
			error &&
			(error.status === 400 || error.status === 404
				? error.value.message
				: ERRORS.saveTransaction),
		submitting: saveTransaction.isPending,
	}
}
