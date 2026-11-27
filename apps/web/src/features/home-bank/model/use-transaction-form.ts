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
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { todayIso } from '../lib/month'
import { type ActionResult, useHomeBankActions } from './store'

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
		occurredOn: todayIso(),
		note: '',
	}
}

export function useTransactionForm({
	transaction,
	accounts,
	categories,
	onSaved,
}: Options) {
	const { saveTransaction, createCategory } = useHomeBankActions()
	const form = useForm<TransactionFormValues>({
		resolver: zodResolver(TransactionFormSchema),
		defaultValues: initialValues(transaction, accounts),
	})
	const [error, setError] = useState<string | null>(null)
	const kind = form.watch('kind')

	/** A category belongs to one kind, so switching kind drops a mismatched one. */
	function changeKind(next: BankTransactionKind) {
		form.setValue('kind', next)
		const category = categories.find(
			(c) => c.id === form.getValues('categoryId'),
		)
		if (category && category.kind !== next) form.setValue('categoryId', '')
	}

	async function addCategory(name: string): Promise<ActionResult> {
		const result = await createCategory({ name, kind })
		if (result.ok)
			form.setValue('categoryId', result.category.id, {
				shouldValidate: true,
			})
		return result
	}

	const onSubmit = form.handleSubmit(async (values) => {
		setError(null)
		const result = await saveTransaction(transaction?.id ?? null, {
			kind: values.kind,
			amountMinor: parseAmountToMinor(values.amount) ?? 0,
			categoryId: values.categoryId,
			accountId: values.accountId,
			occurredOn: values.occurredOn,
			note: values.note || null,
		})
		if (result.ok) onSaved()
		else setError(result.error)
	})

	return {
		form,
		kind,
		kindCategories: categories.filter((c) => c.kind === kind),
		changeKind,
		addCategory,
		onSubmit,
		error,
		submitting: form.formState.isSubmitting,
	}
}
