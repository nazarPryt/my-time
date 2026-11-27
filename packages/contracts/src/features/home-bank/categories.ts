import { z } from 'zod'

export const BANK_TRANSACTION_KINDS = ['income', 'expense'] as const
export const BankTransactionKindSchema = z.enum(BANK_TRANSACTION_KINDS)
export type BankTransactionKind = z.infer<typeof BankTransactionKindSchema>

export const BANK_CATEGORY_NAME_MAX = 30

export const BankCategoryNameSchema = z
	.string()
	.trim()
	.min(1, 'Enter a name')
	.max(
		BANK_CATEGORY_NAME_MAX,
		`Use at most ${BANK_CATEGORY_NAME_MAX} characters`,
	)

/** Each category belongs to one kind, so "Salary" never shows up for an expense. */
export const BankCategorySchema = z.object({
	id: z.uuid(),
	name: z.string(),
	kind: BankTransactionKindSchema,
})
export type BankCategory = z.infer<typeof BankCategorySchema>

export const BankCategoryListSchema = z.array(BankCategorySchema)
export type BankCategoryList = z.infer<typeof BankCategoryListSchema>

export const CreateBankCategoryRequestSchema = z.object({
	name: BankCategoryNameSchema,
	kind: BankTransactionKindSchema,
})
export type CreateBankCategoryRequest = z.infer<
	typeof CreateBankCategoryRequestSchema
>
