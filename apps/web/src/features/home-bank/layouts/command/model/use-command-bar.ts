import {
	type BankTransaction,
	readMoneyLine,
	writeMoneyLine,
} from '@my-time/contracts'
import {
	type FormEvent,
	type KeyboardEvent,
	useMemo,
	useRef,
	useState,
} from 'react'
import { toast } from '@/shared/ui/toaster'
import { monthOf, todayIso } from '../../../lib/month'
import { ERRORS } from '../../../model/error-messages'
import { useDeleteWithUndo } from '../../../model/use-delete-with-undo'
import type { HomeBank } from '../../../model/use-home-bank'
import {
	useDeleteTransaction,
	useSaveTransaction,
} from '../../../model/use-home-bank-mutations'
import { describeTransaction } from '../lib/describe-transaction'
import { buildExamples } from '../lib/examples'
import {
	rankCategories,
	suggestionsFor,
	withCategory,
} from '../lib/suggestions'
import { useSlashToFocus } from './use-slash-to-focus'

const SHAKE: Keyframe[] = [
	{ transform: 'translateX(0)' },
	{ transform: 'translateX(-5px)' },
	{ transform: 'translateX(5px)' },
	{ transform: 'translateX(0)' },
]

function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * The command bar: the line as typed and read, the category dropdown, and
 * saving, editing (a row's line put back in the bar) and deleting.
 */
export function useCommandBar(bank: HomeBank) {
	const saveTransaction = useSaveTransaction()
	const undoAdd = useDeleteTransaction()
	const deletes = useDeleteWithUndo()

	const [text, setText] = useState('')
	const [editing, setEditing] = useState<BankTransaction | null>(null)
	const [highlight, setHighlight] = useState(0)
	const [focused, setFocused] = useState(false)
	/** The row just saved, so the ledger can show it arriving. */
	const [savedId, setSavedId] = useState<string | null>(null)

	const inputRef = useRef<HTMLInputElement>(null)
	const formRef = useRef<HTMLFormElement>(null)
	useSlashToFocus(inputRef)

	const today = todayIso()
	const { categories, accounts, transactions } = bank
	const context = useMemo(
		() => ({ categories, accounts, today }),
		[categories, accounts, today],
	)
	const line = useMemo(() => readMoneyLine(text, context), [text, context])
	const ranked = useMemo(
		() => rankCategories(categories, transactions ?? []),
		[categories, transactions],
	)
	const examples = useMemo(
		() => buildExamples(ranked, context),
		[ranked, context],
	)
	const suggestions = focused ? suggestionsFor(line, text, ranked) : []
	const active = Math.min(highlight, Math.max(0, suggestions.length - 1))
	const saving = saveTransaction.isPending
	const { error } = saveTransaction
	const saveError =
		error &&
		(error.status === 400 || error.status === 404
			? error.value.message
			: ERRORS.saveTransaction)

	function change(next: string) {
		setText(next)
		setHighlight(0)
		saveTransaction.reset()
	}

	function focus() {
		inputRef.current?.focus()
	}

	function clear() {
		setEditing(null)
		change('')
	}

	function pick(index = active) {
		const category = suggestions[index]
		if (!category) return
		change(withCategory(text, line, category, context))
		focus()
	}

	function shake() {
		focus()
		if (prefersReducedMotion()) return
		formRef.current?.animate(SHAKE, { duration: 300 })
	}

	function describe(transaction: BankTransaction) {
		return describeTransaction(transaction, categories, accounts)
	}

	function undo(saved: BankTransaction) {
		undoAdd.mutate(saved.id, {
			onError: () => toast.error(ERRORS.deleteTransaction),
		})
	}

	function save() {
		if (saving) return
		const { entry } = line
		if (!entry) {
			shake()
			return
		}
		const edited = editing
		saveTransaction.mutate(
			{ id: edited?.id ?? null, body: entry },
			{
				onSuccess: (saved) => {
					clear()
					setSavedId(saved.id)
					// Show where it went, such as last month for "30/10".
					bank.showMonth(monthOf(saved.occurredOn))
					if (edited) {
						toast(`Saved ${describe(saved)}`)
						return
					}
					toast(`Added ${describe(saved)}`, {
						action: { label: 'Undo', onClick: () => undo(saved) },
					})
				},
			},
		)
	}

	function submit(event: FormEvent) {
		event.preventDefault()
		save()
	}

	function edit(transaction: BankTransaction) {
		setEditing(transaction)
		change(writeMoneyLine(transaction, context))
		focus()
	}

	function remove(transaction: BankTransaction) {
		if (editing?.id === transaction.id) clear()
		deletes.remove(transaction, describe(transaction))
	}

	function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		const open = suggestions.length > 0
		if (open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
			event.preventDefault()
			const step = event.key === 'ArrowDown' ? 1 : -1
			setHighlight((active + step + suggestions.length) % suggestions.length)
			return
		}
		if (open && event.key === 'Tab' && !event.shiftKey) {
			event.preventDefault()
			pick()
			return
		}
		if (event.key === 'Enter') {
			// A disabled submit button would swallow Enter, so it is handled here.
			event.preventDefault()
			if (open && !line.entry) pick()
			else save()
			return
		}
		if (event.key === 'Escape' && (text || editing)) {
			event.preventDefault()
			clear()
		}
	}

	return {
		inputRef,
		formRef,
		text,
		line,
		today,
		editing,
		examples,
		suggestions,
		active,
		saving,
		saveError,
		savedId,
		change,
		pick,
		submit,
		edit,
		remove,
		cancel: clear,
		removeEditing: () => editing && remove(editing),
		onKeyDown,
		onFocus: () => setFocused(true),
		onBlur: () => setFocused(false),
		/** Fills the bar with an example line. */
		tryLine: (example: string) => {
			change(example)
			focus()
		},
	}
}

export type CommandBarState = ReturnType<typeof useCommandBar>
