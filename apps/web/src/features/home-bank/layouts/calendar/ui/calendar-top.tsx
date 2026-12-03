import { Plus } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import type { HomeBank } from '../../../model/use-home-bank'
import type { CalendarView } from '../model/use-calendar-view'
import { CALENDAR_TEST_IDS as C } from '../test-ids'
import { CurrencySwitch } from './currency-switch'
import { MonthSwitcher } from './month-switcher'
import { MonthTotals } from './month-totals'

interface Props {
	bank: HomeBank
	view: CalendarView
	onAddToday: () => void
}

/** The month switcher, the month's totals and "Add for today". */
export function CalendarTop({ bank, view, onAddToday }: Props) {
	return (
		<div className="flex flex-wrap items-center gap-x-6 gap-y-3">
			<MonthSwitcher month={bank.month} onChange={view.showMonth} />
			<MonthTotals
				summary={bank.summary}
				currency={view.currency}
				loading={bank.monthDimmed || bank.monthLoading}
			/>
			<div className="flex flex-1 items-center justify-end gap-3">
				<CurrencySwitch
					value={view.currency}
					currencies={view.currencies}
					onChange={view.chooseCurrency}
				/>
				<Button
					data-testid={C.addToday}
					onClick={onAddToday}
					className="hidden @2xl/cal:inline-flex"
				>
					<Plus />
					Add for today
				</Button>
			</div>
		</div>
	)
}
