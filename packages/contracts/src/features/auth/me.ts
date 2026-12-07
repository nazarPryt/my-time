import { z } from 'zod'
import { AccountTimeZoneSchema } from '../user-settings/time-zone'

export const MeResponseSchema = z.object({
	id: z.string(),
	email: z.string(),
	name: z.string(),
	...AccountTimeZoneSchema.shape,
})
export type MeResponse = z.infer<typeof MeResponseSchema>
