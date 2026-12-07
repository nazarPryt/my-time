import {
	type BankAccount,
	type BankCategory,
	type BankTransaction,
	type BankTransactionKind,
	DEFAULT_CURRENCY,
} from '@my-time/contracts'
import { useState } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { toast } from '@/shared/ui/toaster'
import { formatSignedMoney } from '../../../lib/format-money'
import { todayIso } from '../../../lib/month'
import { ERRORS } from '../../../model/error-messages'
import { useSaveTransaction } from '../../../model/use-home-bank-mutations'
import { type AmountKey, pressAmountKey } from '../lib/amount-input'
import {
	checkDraft,
	type Draft,
	type DrawerTarget,
	initialDraft,
} from '../lib/draft'

interface Options {
	target: DrawerTarget
	accounts: BankAccount[]
	categories: BankCategory[]
	/** The selected card's account, preselected when adding. */
	accountId: string | null
	/** Saved: the drawer closes and the page shows the entry's month. */
	onSaved: (day: string) => void
	/** Deleted with an Undo toast by the page, which outlives the drawer. */
	onDelete: (transaction: BankTransaction, what: string) => void
}

/** The add drawer's entry: amount typed or tapped key by key, the rest picked. */
export function useTransactionDraft({
	target,
	accounts,
	categories,
	accountId,
	onSaved,
	onDelete,
}: Options) {
	const timeZone = useAccountTimeZone()
	const saveTransaction = useSaveTransaction()

	const [draft, setDraft] = useState<Draft>(() =>
		initialDraft(target, accounts, accountId, todayIso(timeZone)),
	)
	const [problem, setProblem] = useState<string | null>(null)

	const editing = 'transaction' in target ? target.transaction : null
	const currencyOf = (id: string) =>
		accounts.find((a) => a.id === id)?.currency ?? DEFAULT_CURRENCY
	const kindCategories = categories.filter((c) => c.kind === draft.kind)
	const { error } = saveTransaction

	/** "Groceries -€12.50", for toasts. */
	function describe(
		kind: BankTransactionKind,
		amountMinor: number,
		categoryId: string | null,
		forAccount: string,
	) {
		const name =
			categories.find((c) => c.id === categoryId)?.name ?? 'transaction'
		const money = formatSignedMoney(kind, amountMinor, currencyOf(forAccount))
		return `${name} ${money}`
	}

	function change(patch: Partial<Draft>) {
		setDraft((current) => ({ ...current, ...patch }))
		setProblem(null)
	}

	function press(key: AmountKey) {
		setDraft((current) => ({
			...current,
			amount: pressAmountKey(current.amount, key),
		}))
		setProblem(null)
	}

	/** A category belongs to one kind, so switching kind drops it. */
	function changeKind(kind: BankTransactionKind) {
		if (kind === draft.kind) return
		change({ kind, categoryId: null })
	}

	function submit() {
		const check = checkDraft(draft)
		if (check.body === null) {
			setProblem(check.problem)
			return
		}
		const { body } = check
		saveTransaction.mutate(
			{ id: editing?.id ?? null, body },
			{
				onSuccess: () => {
					const what = describe(
						body.kind,
						body.amountMinor,
						body.categoryId,
						body.accountId,
					)
					toast(editing ? `Saved ${what}` : `Added ${what}`)
					onSaved(body.occurredOn)
				},
			},
		)
	}

	function remove() {
		if (!editing) return
		onDelete(
			editing,
			describe(
				editing.kind,
				editing.amountMinor,
				editing.categoryId,
				editing.accountId,
			),
		)
	}

	function serverError(): string | null {
		if (!error) return null
		if (error.status === 400 || error.status === 404) return error.value.message
		return ERRORS.saveTransaction
	}

	return {
		draft,
		editing,
		currency: currencyOf(draft.accountId),
		kindCategories,
		press,
		change,
		changeKind,
		submit,
		remove,
		problem: problem ?? serverError(),
		saving: saveTransaction.isPending,
	}
}

export type TransactionDraft = ReturnType<typeof useTransactionDraft>
