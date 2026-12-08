import type { BankTransaction, Currency, Month } from '@my-time/contracts'
import { useMemo, useState } from 'react'
import { useAccountTimeZone } from '@/shared/lib/account'
import { monthOf, todayIso } from '../../../lib/month'
import type { HomeBank } from '../../../model/use-home-bank'
import { buildMonthGrid, findDay } from '../lib/build-month-grid'
import {
	accountCurrencies,
	gridCurrency,
	shiftDay,
	shownDay,
} from '../lib/calendar-days'

const NO_TRANSACTIONS: BankTransaction[] = []

/** The picked day, the entry being edited and the grid's currency. */
export function useCalendarView(bank: HomeBank) {
	const timeZone = useAccountTimeZone()

	const [picked, setPicked] = useState<string | null>(null)
	const [editingId, setEditingId] = useState<string | null>(null)
	const [chosenCurrency, setChosenCurrency] = useState<Currency | null>(null)

	const today = todayIso(timeZone)
	const day = shownDay(bank.month, picked, today)
	const currencies = useMemo(
		() => accountCurrencies(bank.accounts),
		[bank.accounts],
	)
	const currency = gridCurrency(chosenCurrency, currencies)
	// While another month loads, the one before stays in the cache: show the new month's days empty, not the old entries.
	const transactions =
		bank.monthDimmed || !bank.transactions ? NO_TRANSACTIONS : bank.transactions
	const grid = useMemo(
		() =>
			buildMonthGrid({
				month: bank.month,
				transactions,
				accounts: bank.accounts,
				currency,
				today,
			}),
		[bank.month, transactions, bank.accounts, currency, today],
	)
	const editing = transactions.find((t) => t.id === editingId) ?? null

	function pickDay(date: string) {
		setPicked(date)
		setEditingId(null)
		const month = monthOf(date)
		if (month !== bank.month) bank.showMonth(month)
	}

	function showMonth(month: Month) {
		setPicked(null)
		setEditingId(null)
		bank.showMonth(month)
	}

	return {
		today,
		/** The day the panel shows. */
		day,
		calendarDay: findDay(grid, day),
		grid,
		/** False while the month is loading or failed to load. */
		loaded: !bank.monthDimmed && bank.transactions !== undefined,
		currency,
		currencies,
		chooseCurrency: setChosenCurrency,
		editing,
		edit: (transaction: BankTransaction) => setEditingId(transaction.id),
		stopEditing: () => setEditingId(null),
		pickDay,
		stepDay: (delta: number) => pickDay(shiftDay(day, delta)),
		showMonth,
	}
}

export type CalendarView = ReturnType<typeof useCalendarView>
