import type { Currency } from '@my-time/contracts'
import type { CalendarWeek } from '../lib/build-month-grid'
import { formatWholeMoney } from '../lib/cell-money'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	week: CalendarWeek
	index: number
	currency: Currency
}

/** The week's spending, right of Sunday; hidden on a phone. */
export function WeekTotal({ week, index, currency }: Props) {
	return (
		<div
			data-testid={C.week(index)}
			className="hidden flex-col items-end justify-center border-l border-border pr-2 text-[12.5px] tabular-nums text-muted-foreground @2xl/cal:flex"
		>
			{week.spentMinor > 0 ? (
				<b className="font-semibold text-foreground">
					{formatWholeMoney(week.spentMinor, currency)}
				</b>
			) : (
				'—'
			)}
		</div>
	)
}
