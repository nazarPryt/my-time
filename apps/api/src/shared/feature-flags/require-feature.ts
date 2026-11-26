import { FEATURE_FLAG_ERRORS, type FeatureFlag } from '@my-time/contracts'
import { Elysia } from 'elysia'
import { authMacro } from '../auth-macro'
import { featureFlags } from './provider'

/**
 * `{ feature: 'home-bank' }` on a route or guard = `auth: true` plus a 404
 * while the flag is off for the user, so the routes look like they don't exist.
 */
export const featureMacro = new Elysia({ name: 'feature-macro' })
	.use(authMacro)
	.macro({
		feature: (flag: FeatureFlag) => ({
			auth: true,
			beforeHandle(context) {
				// `auth` resolves userId first, but Elysia doesn't type it inside this hook.
				const { userId, status } = context as typeof context & {
					userId: string
				}
				if (!featureFlags.isEnabled(flag, { userId }))
					return status('Not Found', FEATURE_FLAG_ERRORS.NOT_FOUND)
			},
		}),
	})
