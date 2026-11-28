import { z } from 'zod'

export const HealthResponseSchema = z.object({ status: z.literal('ok') })
export type HealthResponse = z.infer<typeof HealthResponseSchema>

export const HEALTH_ERRORS = {
	DATABASE_UNAVAILABLE: { status: 'database unavailable' },
} as const

export const HealthErrorSchema = z.object({
	status: z.literal(HEALTH_ERRORS.DATABASE_UNAVAILABLE.status),
})
export type HealthError = z.infer<typeof HealthErrorSchema>
