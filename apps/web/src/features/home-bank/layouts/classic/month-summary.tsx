import type { BankMonthSummary, Month } from '@my-time/contracts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { formatMoney } from '../../lib/format-money'
import { formatMonth, shiftMonth } from '../../lib/month'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'
import { MonthTotal } from './month-total'

type Props = {
	month: Month
	summary: BankMonthSummary | null
	loading: boolean
	onMonthChange: (month: Month) => void
}

/** The month switcher and the month's in / out / net, one row per currency. */
export function MonthSummary({
	month,
	summary,
	loading,
	onMonthChange,
}: Props) {
	return (
		<Card data-testid={T.summary} size="sm">
			<CardHeader className="flex items-center justify-between gap-2">
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={T.previousMonth}
					aria-label="Previous month"
					onClick={() => onMonthChange(shiftMonth(month, -1))}
				>
					<ChevronLeft />
				</Button>
				<h2
					data-testid={T.month}
					aria-live="polite"
					className="text-sm font-semibold text-foreground"
				>
					{formatMonth(month)}
				</h2>
				<Button
					variant="ghost"
					size="icon-sm"
					data-testid={T.nextMonth}
					aria-label="Next month"
					onClick={() => onMonthChange(shiftMonth(month, 1))}
				>
					<ChevronRight />
				</Button>
			</CardHeader>
			<CardContent
				data-testid={T.monthTotals}
				aria-busy={loading}
				className={cn('space-y-3 transition-opacity', loading && 'opacity-50')}
			>
				{summary?.totals.map((totals) => (
					<dl
						key={totals.currency}
						data-testid={T.totals(totals.currency)}
						className="grid grid-cols-3 gap-2 text-center"
					>
						<MonthTotal
							label="Income"
							testId={T.totalIncome}
							value={formatMoney(totals.incomeMinor, totals.currency)}
							className="text-green-600 dark:text-green-400"
						/>
						<MonthTotal
							label="Expenses"
							testId={T.totalExpense}
							value={formatMoney(totals.expenseMinor, totals.currency)}
						/>
						<MonthTotal
							label="Net"
							testId={T.totalNet}
							value={formatMoney(totals.netMinor, totals.currency)}
							className={cn(totals.netMinor < 0 && 'text-destructive')}
						/>
					</dl>
				))}
			</CardContent>
		</Card>
	)
}
