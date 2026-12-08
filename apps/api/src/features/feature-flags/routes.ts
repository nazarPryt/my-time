import {
	FEATURE_FLAGS_ROUTES,
	FeatureFlagsResponseSchema,
} from '@my-time/contracts'
import { authMacro } from '@shared/auth-macro'
import { getEnabledFlags } from '@shared/feature-flags'
import { Elysia } from 'elysia'

export const featureFlagsPlugin = new Elysia({
	prefix: FEATURE_FLAGS_ROUTES.prefix,
})
	.use(authMacro)
	.guard({ auth: true }, (app) =>
		app.get(
			FEATURE_FLAGS_ROUTES.root,
			({ userId }) => ({ enabled: getEnabledFlags(userId) }),
			{ response: { 200: FeatureFlagsResponseSchema } },
		),
	)
