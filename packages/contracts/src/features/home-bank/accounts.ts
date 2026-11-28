import { z } from 'zod'
import { BalanceMinorSchema, CurrencySchema } from './money'

export const BANK_ACCOUNT_NAME_MAX = 40

export const BankAccountNameSchema = z
	.string()
	.trim()
	.min(1, 'Enter a name')
	.max(BANK_ACCOUNT_NAME_MAX, `Use at most ${BANK_ACCOUNT_NAME_MAX} characters`)

export const BankAccountSchema = z.object({
	id: z.uuid(),
	name: z.string(),
	currency: CurrencySchema,
	openingBalanceMinor: z.number().int(),
	/** Opening balance + income − expenses. Calculated, never stored. */
	balanceMinor: z.number().int(),
	/** Preselected when adding a transaction. Each user has exactly one. */
	isDefault: z.boolean(),
	createdAt: z.string(),
})
export type BankAccount = z.infer<typeof BankAccountSchema>

export const BankAccountListSchema = z.array(BankAccountSchema)
export type BankAccountList = z.infer<typeof BankAccountListSchema>

export const CreateBankAccountRequestSchema = z.object({
	name: BankAccountNameSchema,
	currency: CurrencySchema,
	openingBalanceMinor: BalanceMinorSchema,
})
export type CreateBankAccountRequest = z.infer<
	typeof CreateBankAccountRequestSchema
>

export const UpdateBankAccountRequestSchema = z.object({
	name: BankAccountNameSchema,
})
export type UpdateBankAccountRequest = z.infer<
	typeof UpdateBankAccountRequestSchema
>
