import type { BankTransaction } from '@my-time/contracts'
import { useRef } from 'react'
import { useHomeBankTelegram } from '../../model/use-home-bank-telegram'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'
import { TelegramCard } from '../../ui/telegram-card'
import type { HomeBankLayoutProps } from '../layout-contract'
import { useCalendarView } from './model/use-calendar-view'
import { CALENDAR_TEST_IDS as C } from './test-ids'
import { CalendarAccounts } from './ui/calendar-accounts'
import { CalendarMonth } from './ui/calendar-month'
import { CalendarTop } from './ui/calendar-top'
import { DAY_FORM_AMOUNT_ID } from './ui/day-form'
import { DayPanel } from './ui/day-panel'

function smooth(): ScrollBehavior {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches
		? 'auto'
		: 'smooth'
}

/** After the day's panel has rendered: put the cursor in its amount. */
function focusAmount() {
	requestAnimationFrame(() =>
		document.getElementById(DAY_FORM_AMOUNT_ID)?.focus(),
	)
}

/** The month as a calendar tinted by spending, with the picked day's entries and a form beside it. */
export function Layout({ bank }: HomeBankLayoutProps) {
	const view = useCalendarView(bank)
	const telegram = useHomeBankTelegram()

	const panelRef = useRef<HTMLElement>(null)

	/** Below the grid (a phone, a narrow window) the panel scrolls into sight; beside it, it already is. */
	function pickDay(date: string) {
		view.pickDay(date)
		requestAnimationFrame(() =>
			panelRef.current?.scrollIntoView({
				block: 'nearest',
				behavior: smooth(),
			}),
		)
	}

	function addForToday() {
		view.pickDay(view.today)
		focusAmount()
	}

	function edit(transaction: BankTransaction) {
		view.edit(transaction)
		focusAmount()
	}

	return (
		<div
			data-testid={C.root}
			className="@container/cal mx-auto max-w-[1280px] space-y-4 sm:space-y-5"
		>
			<CalendarTop bank={bank} view={view} onAddToday={addForToday} />
			{bank.error && (
				<p
					data-testid={T.error}
					role="alert"
					className="text-sm text-destructive"
				>
					{bank.error}
				</p>
			)}
			<div className="grid items-start gap-3.5 @4xl/cal:grid-cols-[minmax(0,1fr)_340px] @4xl/cal:gap-5 @6xl/cal:grid-cols-[minmax(0,1fr)_360px]">
				<CalendarMonth bank={bank} view={view} onPick={pickDay} />
				<DayPanel ref={panelRef} bank={bank} view={view} onEdit={edit} />
			</div>
			<CalendarAccounts accounts={bank.accounts} />
			<TelegramCard telegram={telegram} />
		</div>
	)
}
