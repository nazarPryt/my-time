import {
	BANK_TRANSACTION_NOTE_MAX,
	type BankAccount,
	type BankCategory,
	type MoneyLine,
} from '@my-time/contracts'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { relativeDayLabel } from '../../../lib/day-label'
import { formatMoney } from '../../../lib/format-money'
import { CategoryIcon } from '../../../ui/category-icon'
import { COMMAND_TEST_IDS as T } from '../test-ids'
import { Chip, ChipHint } from './chip'

type Line = MoneyLine<BankCategory, BankAccount>

interface Props {
	line: Line
	today: string
}

function KindChip({ line }: { line: Line }) {
	const { kind, from } = line.kind
	const income = kind === 'income'
	const Icon = income ? ArrowDownLeft : ArrowUpRight

	return (
		<Chip testId={T.chip('kind')} tone={kind}>
			<Icon className="size-3.5" />
			{income ? 'Income' : 'Expense'}
			{income && from === 'category' && <ChipHint>from category</ChipHint>}
		</Chip>
	)
}

function AmountChip({ line }: { line: Line }) {
	const { amount } = line
	const testId = T.chip('amount')
	if (amount.status === 'invalid')
		return (
			<Chip testId={testId} label="Amount" tone="bad">
				“{amount.text}” isn’t an amount
			</Chip>
		)
	if (amount.status === 'missing')
		return (
			<Chip testId={testId} label="Amount" tone="missing">
				12.50
			</Chip>
		)
	const currency = line.account.account?.currency ?? 'EUR'
	return (
		<Chip testId={testId} label="Amount">
			<b className="font-semibold tabular-nums">
				{formatMoney(amount.minor, currency)}
			</b>
		</Chip>
	)
}

function CategoryChip({ line }: { line: Line }) {
	const { category } = line
	const testId = T.chip('category')
	if (category.status === 'found')
		return (
			<Chip testId={testId} label="Category">
				<CategoryIcon category={category.category} size={20} round />
				{category.category.name}
			</Chip>
		)
	if (category.status === 'partial')
		return (
			<Chip testId={testId} label="Category" tone="missing">
				{category.query}…<ChipHint>{category.options.length} matches</ChipHint>
			</Chip>
		)
	if (category.status === 'unknown') {
		const kind = line.kind.from === 'typed' ? `${line.kind.kind} ` : ''
		return (
			<Chip testId={testId} label="Category" tone="bad">
				No {kind}category “{category.query}”
			</Chip>
		)
	}
	return (
		<Chip testId={testId} label="Category" tone="missing">
			groceries, rent…
		</Chip>
	)
}

function DayChip({ line, today }: Props) {
	const { day } = line
	if (day.status === 'invalid')
		return (
			<Chip testId={T.chip('day')} label="Day" tone="bad">
				“{day.text}” isn’t a day
			</Chip>
		)
	return (
		<Chip testId={T.chip('day')} label="Day">
			{relativeDayLabel(day.date, today)}
		</Chip>
	)
}

function NoteChip({ line }: { line: Line }) {
	if (!line.note) return null
	if (line.noteTooLong)
		return (
			<Chip testId={T.chip('note')} label="Note" tone="bad">
				Use at most {BANK_TRANSACTION_NOTE_MAX} characters
			</Chip>
		)
	return (
		<Chip testId={T.chip('note')} label="Note">
			<span className="max-w-60 truncate">“{line.note}”</span>
		</Chip>
	)
}

/** The line as read so far, one chip per part, updated with every key. */
export function CommandPreview({ line, today }: Props) {
	const { account } = line.account

	return (
		<div
			data-testid={T.preview}
			aria-live="polite"
			className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] md:flex-wrap"
		>
			<KindChip line={line} />
			<AmountChip line={line} />
			{line.amount.status !== 'invalid' && <CategoryChip line={line} />}
			{account && (
				<Chip testId={T.chip('account')} label="Account">
					{account.name}
					{!line.account.typed && <ChipHint>default</ChipHint>}
				</Chip>
			)}
			<DayChip line={line} today={today} />
			<NoteChip line={line} />
		</div>
	)
}
