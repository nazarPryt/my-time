import type {
	BankCategory,
	BankTransaction,
	BankTransactionKind,
} from '@my-time/contracts'
import { useEffect, useRef, useState } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { toast } from '@/shared/ui/toaster'
import { monthOf, todayIso } from '../../../lib/month'
import { ERRORS } from '../../../model/error-messages'
import type { HomeBank } from '../../../model/use-home-bank'
import {
	useDeleteTransaction,
	useSaveTransaction,
} from '../../../model/use-home-bank-mutations'
import { describeTransaction } from '../lib/describe-transaction'
import {
	checkDraft,
	type Draft,
	type DraftErrors,
	defaultAccountId,
	editDraft,
	newDraft,
	nextDraft,
	withKind,
} from '../lib/draft'
import { rankCategories } from '../lib/rank-categories'

interface Options {
	bank: HomeBank
	/** The composer sits beside the list: after each choice the cursor goes back to the amount, so Enter saves. */
	inline: boolean
	/** Runs once the saved transaction is in the list. */
	onSaved: (transaction: BankTransaction) => void
}

/** The always-open form: a new entry, or a transaction loaded for editing. */
export function useComposer({ bank, inline, onSaved }: Options) {
	const timeZone = useAccountTimeZone()
	const saveTransaction = useSaveTransaction()
	const deleteTransaction = useDeleteTransaction()

	const [draft, setDraft] = useState<Draft>(() =>
		newDraft(bank.accounts, todayIso(timeZone)),
	)
	const [errors, setErrors] = useState<DraftErrors>({})
	// Focus waits for the render that puts the new value in the field.
	const [focusRequest, setFocusRequest] = useState<{ select: boolean } | null>(
		null,
	)

	const amountRef = useRef<HTMLInputElement>(null)

	// An account deleted since it was chosen falls back to the default one.
	const accountId = bank.accounts.some((a) => a.id === draft.accountId)
		? draft.accountId
		: defaultAccountId(bank.accounts)
	const current: Draft = { ...draft, accountId }
	const account = bank.accounts.find((a) => a.id === accountId)
	const categories = rankCategories(
		bank.categories,
		draft.kind,
		bank.transactions ?? [],
	)
	const { error } = saveTransaction
	const saveError =
		error &&
		(error.status === 400 || error.status === 404
			? error.value.message
			: ERRORS.saveTransaction)

	function focusAmount(select = false) {
		const input = amountRef.current
		if (!input) return
		input.focus()
		if (select) input.select()
	}

	function backToAmount() {
		if (inline) focusAmount()
	}

	function change(patch: Partial<Draft>, fixed?: keyof DraftErrors) {
		setDraft((previous) => ({ ...previous, ...patch }))
		if (fixed && errors[fixed]) setErrors(({ [fixed]: _, ...rest }) => rest)
	}

	function setKind(kind: BankTransactionKind) {
		setDraft((previous) => withKind(previous, kind))
		backToAmount()
	}

	function pickCategory(category: BankCategory) {
		change({ categoryId: category.id }, 'category')
		backToAmount()
	}

	function pickAccount(id: string) {
		change({ accountId: id })
		backToAmount()
	}

	function pickDay(day: string) {
		change({ day })
		backToAmount()
	}

	function startNew(kind: BankTransactionKind = 'expense') {
		setDraft(newDraft(bank.accounts, todayIso(timeZone), kind))
		setErrors({})
		saveTransaction.reset()
	}

	function startEdit(transaction: BankTransaction) {
		setDraft(editDraft(transaction))
		setErrors({})
		saveTransaction.reset()
		if (inline) setFocusRequest({ select: true })
	}

	function undoAdd(transaction: BankTransaction) {
		deleteTransaction.mutate(transaction.id, {
			onError: () => toast.error(ERRORS.deleteTransaction),
		})
	}

	function saved(transaction: BankTransaction, edited: boolean) {
		// A day in another month shows that month, so the row is on screen.
		bank.showMonth(monthOf(transaction.occurredOn))
		if (edited) {
			setDraft(newDraft(bank.accounts, todayIso(timeZone)))
			toast('Saved')
		} else {
			setDraft(nextDraft)
			const what = describeTransaction(
				transaction,
				bank.categories,
				bank.accounts,
			)
			toast(`Added ${what}`, {
				action: { label: 'Undo', onClick: () => undoAdd(transaction) },
			})
		}
		backToAmount()
		onSaved(transaction)
	}

	function submit() {
		if (saveTransaction.isPending) return
		const check = checkDraft(current)
		if (check.errors) {
			setErrors(check.errors)
			if (check.errors.amount) focusAmount()
			return
		}
		setErrors({})
		const edited = current.editing !== null
		saveTransaction.mutate(
			{ id: current.editing?.id ?? null, body: check.body },
			{ onSuccess: (transaction) => saved(transaction, edited) },
		)
	}

	useEffect(() => {
		const input = amountRef.current
		if (!focusRequest || !input) return
		input.focus()
		if (focusRequest.select) input.select()
	}, [focusRequest])

	return {
		draft: current,
		account,
		/** The kind's categories, most used this month first. */
		categories,
		errors,
		saveError,
		saving: saveTransaction.isPending,
		amountRef,
		focusAmount,
		setAmount: (amount: string) => change({ amount }, 'amount'),
		setNote: (note: string) => change({ note }, 'note'),
		setKind,
		pickCategory,
		pickAccount,
		pickDay,
		startNew,
		startEdit,
		/** Back to an empty expense; "Esc clears", and Cancel while editing. */
		clear: () => startNew(),
		submit,
	}
}

export type Composer = ReturnType<typeof useComposer>
