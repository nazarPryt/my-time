import type {
	BankCategory,
	BankSubscription,
	Currency,
} from '@my-time/contracts'
import { format, parseISO } from 'date-fns'
import { Repeat } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { categoryStyle } from '../../../lib/category-style'
import { formatMoney } from '../../../lib/format-money'
import type { CalendarDay } from '../lib/build-month-grid'
import {
	formatCellMoney,
	formatWholeIncome,
	formatWholeMoney,
} from '../lib/cell-money'
import { CALENDAR_TEST_IDS as C } from '../test-ids'

interface Props {
	day: CalendarDay
	/** The grid's currency: the tint and the large amount. */
	currency: Currency
	selected: boolean
	categories: ReadonlyMap<string, BankCategory>
	/** Subscriptions charged on this day. */
	bills: readonly BankSubscription[]
	onPick: (date: string) => void
}

const SHAPE =
	'relative flex h-[54px] flex-col items-center justify-between overflow-hidden rounded-lg border border-transparent p-1 @2xl/cal:h-[92px] @2xl/cal:items-stretch @2xl/cal:rounded-[10px] @2xl/cal:px-2 @2xl/cal:py-[7px]'

/** "Tuesday 24 November: spent €76.99, income +€50.00; bills due: VPS" */
function describe(
	day: CalendarDay,
	bills: readonly BankSubscription[],
): string {
	const text = describeMoney(day)
	if (bills.length === 0) return text
	return `${text}; bills due: ${bills.map((b) => b.name).join(', ')}`
}

function describeMoney(day: CalendarDay): string {
	const date = format(parseISO(day.date), 'EEEE d MMMM')
	const parts = [
		...day.spent.map((s) => `spent ${formatMoney(s.minor, s.currency)}`),
		...day.income.map((s) => `income ${formatMoney(s.minor, s.currency)}`),
	]
	if (parts.length === 0 && day.transactions.length > 0)
		return `${date}: ${day.transactions.length} entries`
	if (parts.length === 0) return `${date}: nothing recorded`
	return `${date}: ${parts.join(', ')}`
}

function DayAmount({ day, currency }: Pick<Props, 'day' | 'currency'>) {
	const others = day.spent.filter((s) => s.currency !== currency)
	const otherText = others
		.map((s) => formatWholeMoney(s.minor, s.currency))
		.join(' ')

	if (day.spentMinor === 0 && others.length === 0) return null

	if (day.spentMinor === 0) {
		return (
			<span
				data-testid={C.daySpent}
				className="text-[10.5px] font-medium tabular-nums text-muted-foreground @2xl/cal:text-[11px]"
			>
				{otherText}
			</span>
		)
	}

	return (
		<span
			data-testid={C.daySpent}
			className="flex flex-col items-center font-semibold tabular-nums @2xl/cal:items-start"
		>
			<span className="text-[10.5px] @2xl/cal:hidden">
				{formatWholeMoney(day.spentMinor, currency)}
			</span>
			<span className="hidden text-sm @2xl/cal:inline">
				{formatCellMoney(day.spentMinor, currency)}
			</span>
			{otherText && (
				<span className="hidden text-[10.5px] font-medium text-muted-foreground @2xl/cal:block">
					{otherText}
				</span>
			)}
		</span>
	)
}

function IncomeMark({ day }: { day: CalendarDay }) {
	if (day.income.length === 0) return null

	return (
		<>
			<span
				aria-hidden
				className="ml-0.5 size-[5px] shrink-0 rounded-full bg-green-500 @2xl/cal:hidden"
			/>
			<span className="hidden gap-1 @2xl/cal:flex">
				{day.income.map((income) => (
					<span
						key={income.currency}
						data-testid={C.dayIncome}
						className="rounded-[5px] bg-green-500/12 whitespace-nowrap px-[5px] text-[10.5px] leading-[17px] font-semibold tabular-nums text-green-600 dark:text-green-400"
					>
						{formatWholeIncome(income.minor, income.currency)}
					</span>
				))}
			</span>
		</>
	)
}

function CategoryDots({ day, categories }: Pick<Props, 'day' | 'categories'>) {
	if (day.categoryIds.length === 0) return null

	return (
		<span aria-hidden className="mt-[3px] hidden gap-[3px] @2xl/cal:flex">
			{day.categoryIds.map((id) => (
				<span
					key={id ?? 'none'}
					data-testid={C.dayDot}
					className="size-1.5 rounded-full"
					style={{
						background: categoryStyle(id ? categories.get(id) : null).color,
					}}
				/>
			))}
		</span>
	)
}

/** A repeat mark in the corner of a day a subscription is charged on. */
function BillMark({ bills }: { bills: readonly BankSubscription[] }) {
	if (bills.length === 0) return null

	return (
		<span
			data-testid={C.dayBill}
			aria-hidden
			className="absolute top-0.5 left-0.5 grid size-3.5 place-items-center rounded-full bg-amber-500 text-white @2xl/cal:top-auto @2xl/cal:right-1.5 @2xl/cal:bottom-1.5 @2xl/cal:left-auto @2xl/cal:size-[18px]"
		>
			<Repeat className="size-2.5 @2xl/cal:size-3" />
		</span>
	)
}

/** One day of the month: its number, a tint by spending, income, category dots and bill marks. */
export function DayCell({
	day,
	currency,
	selected,
	categories,
	bills,
	onPick,
}: Props) {
	if (!day.inMonth) {
		return (
			<div
				aria-hidden
				className={cn(
					SHAPE,
					'bg-foreground/[0.025] text-xs font-semibold text-muted-foreground opacity-30 @2xl/cal:text-[12.5px]',
				)}
			>
				{day.dayOfMonth}
			</div>
		)
	}

	return (
		<button
			type="button"
			data-testid={C.day(day.date)}
			aria-pressed={selected}
			aria-label={describe(day, bills)}
			aria-current={day.today ? 'date' : undefined}
			onClick={() => onPick(day.date)}
			className={cn(
				SHAPE,
				'text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
				day.future
					? 'border-dashed border-foreground/10 hover:border-foreground/25'
					: 'bg-foreground/[0.025] hover:border-foreground/20',
				selected &&
					'border-blue-500 ring-1 ring-blue-500 hover:border-blue-500',
			)}
		>
			<span
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[oklch(0.72_0.17_40)]"
				style={{ opacity: day.heat }}
			/>
			<span className="relative flex w-full items-center justify-center gap-1 text-xs font-semibold text-muted-foreground @2xl/cal:justify-between @2xl/cal:text-[12.5px]">
				<span
					className={cn(
						day.today &&
							'-mt-0.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-blue-500 px-1 text-white @2xl/cal:-mt-[3px] @2xl/cal:-ml-1 @2xl/cal:h-[22px] @2xl/cal:min-w-[22px] @2xl/cal:px-1.5',
					)}
				>
					{day.dayOfMonth}
				</span>
				<IncomeMark day={day} />
			</span>
			<span className="relative flex flex-col items-center text-foreground @2xl/cal:items-start">
				<DayAmount day={day} currency={currency} />
				<CategoryDots day={day} categories={categories} />
			</span>
			<BillMark bills={bills} />
		</button>
	)
}
