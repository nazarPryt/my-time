import { z } from 'zod'

/** Every error body the permesso routes answer with. */
export const PERMESSO_ERRORS = {
	PRACTICE_NUMBER_REQUIRED_FOR_CHECK: {
		code: 'PRACTICE_NUMBER_REQUIRED_FOR_CHECK',
		message: 'Set a practice number before checking',
	},
	PRACTICE_NUMBER_REQUIRED_FOR_TELEGRAM: {
		code: 'PRACTICE_NUMBER_REQUIRED_FOR_TELEGRAM',
		message: 'Set a practice number before connecting Telegram',
	},
	TELEGRAM_NOT_CONFIGURED: {
		code: 'TELEGRAM_NOT_CONFIGURED',
		message: 'Telegram notifications are not configured on this server',
	},
} as const

export type PermessoErrorCode = keyof typeof PERMESSO_ERRORS

const entries = Object.values(PERMESSO_ERRORS)

export const PermessoErrorSchema = z.object({
	code: z.enum(entries.map((e) => e.code)),
	message: z.enum(entries.map((e) => e.message)),
})
export type PermessoError = z.infer<typeof PermessoErrorSchema>
