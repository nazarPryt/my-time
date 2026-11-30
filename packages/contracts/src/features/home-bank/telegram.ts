import { z } from 'zod'

export const HomeBankTelegramStatusSchema = z.object({
	connected: z.boolean(),
	/** False while the server runs without the Home Bank bot token. */
	available: z.boolean(),
})
export type HomeBankTelegramStatus = z.infer<
	typeof HomeBankTelegramStatusSchema
>

export const HomeBankTelegramLinkSchema = z.object({
	deepLink: z.string(),
})
export type HomeBankTelegramLink = z.infer<typeof HomeBankTelegramLinkSchema>
