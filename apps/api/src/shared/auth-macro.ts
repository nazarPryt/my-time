import { AUTH_ERRORS } from '@my-time/contracts'
import { Elysia } from 'elysia'
import { jwtPlugin, verifyBearerToken } from './jwt'

export const authMacro = new Elysia({ name: 'auth-macro' })
	.use(jwtPlugin)
	.macro({
		auth: {
			async resolve({ status, headers, jwt }) {
				const verified = await verifyBearerToken(jwt, headers.authorization)
				if (!verified) return status('Unauthorized', AUTH_ERRORS.UNAUTHORIZED)
				return { userId: verified.userId, tokenExpiresAt: verified.expiresAt }
			},
		},
	})
