import { z } from 'zod'

export const RegisterRequestSchema = z.object({
	email: z.email(),
	name: z.string().min(1),
	password: z.string().min(4),
	/** The device's timezone; an unknown name falls back to the default. */
	timeZone: z.string().max(100).optional(),
})
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>
