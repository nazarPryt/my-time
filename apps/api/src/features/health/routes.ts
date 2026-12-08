import {
	HEALTH_ERRORS,
	HEALTH_ROUTES,
	HealthErrorSchema,
	HealthResponseSchema,
} from '@my-time/contracts'
import { Elysia } from 'elysia'
import { healthService } from './service'

// Public: Docker healthchecks and uptime probes call it without a token.
export const healthPlugin = new Elysia({ prefix: HEALTH_ROUTES.prefix }).get(
	HEALTH_ROUTES.root,
	async ({ status }) => {
		if (!(await healthService.isDatabaseUp()))
			return status('Service Unavailable', HEALTH_ERRORS.DATABASE_UNAVAILABLE)
		return { status: 'ok' as const }
	},
	{ response: { 200: HealthResponseSchema, 503: HealthErrorSchema } },
)
