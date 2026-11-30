import { z } from 'zod'
import { FeatureFlagErrorSchema } from '../feature-flags'

export const HOME_BANK_ERRORS = {
	ACCOUNT_NOT_FOUND: {
		code: 'ACCOUNT_NOT_FOUND',
		message: 'Account not found',
	},
	ACCOUNT_NAME_TAKEN: {
		code: 'ACCOUNT_NAME_TAKEN',
		message: 'You already have an account with this name',
	},
	ACCOUNT_NOT_EMPTY: {
		code: 'ACCOUNT_NOT_EMPTY',
		message: 'Only an account without transactions can be deleted',
	},
	CATEGORY_NAME_TAKEN: {
		code: 'CATEGORY_NAME_TAKEN',
		message: 'You already have a category with this name',
	},
	TRANSACTION_NOT_FOUND: {
		code: 'TRANSACTION_NOT_FOUND',
		message: 'Transaction not found',
	},
	INVALID_ACCOUNT: {
		code: 'INVALID_ACCOUNT',
		message: 'Choose one of your accounts',
	},
	INVALID_CATEGORY: {
		code: 'INVALID_CATEGORY',
		message: 'Choose one of your categories of the same kind',
	},
	TELEGRAM_NOT_CONFIGURED: {
		code: 'TELEGRAM_NOT_CONFIGURED',
		message: 'The Home Bank Telegram bot is not set up on this server',
	},
} as const

export type HomeBankErrorCode = keyof typeof HOME_BANK_ERRORS

const entries = Object.values(HOME_BANK_ERRORS)

export const HomeBankErrorSchema = z.object({
	code: z.enum(entries.map((e) => e.code)),
	message: z.enum(entries.map((e) => e.message)),
})
export type HomeBankError = z.infer<typeof HomeBankErrorSchema>

/** A 404 means a missing record, or the whole feature being off for the user. */
export const HomeBankNotFoundErrorSchema = z.union([
	HomeBankErrorSchema,
	FeatureFlagErrorSchema,
])
