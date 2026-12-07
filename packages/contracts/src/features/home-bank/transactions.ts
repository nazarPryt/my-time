import { z } from 'zod'
import { MonthSchema } from '../../shared'
import { BankTransactionKindSchema } from './categories'
import { AmountMinorSchema, CurrencySchema } from './money'

/** `subscription`: recorded by the server on a subscription's due date; never sent by a client. */
export const BANK_TRANSACTION_SOURCES = [
	'web',
	'telegram',
	'subscription',
] as const
export const BankTransactionSourceSchema = z.enum(BANK_TRANSACTION_SOURCES)
export type BankTransactionSource = z.infer<typeof BankTransactionSourceSchema>

export const BANK_TRANSACTION_NOTE_MAX = 200

export const BankTransactionSchema = z.object({
	id: z.uuid(),
	accountId: z.uuid(),
	categoryId: z.uuid().nullable(),
	kind: BankTransactionKindSchema,
	/** Always positive; `kind` gives the direction. */
	amountMinor: z.number().int(),
	/** The day the money moved, "2026-11-24". */
	occurredOn: z.iso.date(),
	note: z.string().nullable(),
	source: BankTransactionSourceSchema,
	/** The subscription that recorded it; null for manual entries or once the subscription is deleted. */
	subscriptionId: z.uuid().nullable(),
	createdAt: z.string(),
})
export type BankTransaction = z.infer<typeof BankTransactionSchema>

export const BankTransactionListSchema = z.array(BankTransactionSchema)
export type BankTransactionList = z.infer<typeof BankTransactionListSchema>

const NoteSchema = z
	.string()
	.trim()
	.max(
		BANK_TRANSACTION_NOTE_MAX,
		`Use at most ${BANK_TRANSACTION_NOTE_MAX} characters`,
	)
	.nullable()

export const CreateBankTransactionRequestSchema = z.object({
	accountId: z.uuid(),
	categoryId: z.uuid().nullable(),
	kind: BankTransactionKindSchema,
	amountMinor: AmountMinorSchema,
	occurredOn: z.iso.date(),
	/** An empty note is stored as null. */
	note: NoteSchema.optional(),
})
export type CreateBankTransactionRequest = z.infer<
	typeof CreateBankTransactionRequestSchema
>

/** Only the fields sent change. */
export const UpdateBankTransactionRequestSchema =
	CreateBankTransactionRequestSchema.partial()
export type UpdateBankTransactionRequest = z.infer<
	typeof UpdateBankTransactionRequestSchema
>

/** One month's totals for the accounts in one currency (no conversion). */
export const BankCurrencyTotalsSchema = z.object({
	currency: CurrencySchema,
	incomeMinor: z.number().int(),
	expenseMinor: z.number().int(),
	netMinor: z.number().int(),
})
export type BankCurrencyTotals = z.infer<typeof BankCurrencyTotalsSchema>

export const BankMonthSummarySchema = z.object({
	month: MonthSchema,
	/** One entry per currency the user has an account in, zeros included. */
	totals: z.array(BankCurrencyTotalsSchema),
})
export type BankMonthSummary = z.infer<typeof BankMonthSummarySchema>
