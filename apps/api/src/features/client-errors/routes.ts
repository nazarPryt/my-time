import {
	CLIENT_ERRORS_ROUTES,
	ClientErrorReportSchema,
} from '@my-time/contracts'
import { jwtPlugin, verifyBearerToken } from '@shared/jwt'
import { Elysia } from 'elysia'
import { clientErrorsService } from './service'

export const clientErrorsPlugin = new Elysia({
	prefix: CLIENT_ERRORS_ROUTES.prefix,
})
	.use(jwtPlugin)
	.post(
		CLIENT_ERRORS_ROUTES.root,
		async ({ body, headers, request, server, jwt, status }) => {
			const clientKey =
				headers['x-forwarded-for']?.split(',')[0]?.trim() ||
				server?.requestIP(request)?.address ||
				'unknown'
			const accepted = clientErrorsService.report(body, {
				clientKey,
				userAgent: headers['user-agent']?.slice(0, 300),
				userId: (await verifyBearerToken(jwt, headers.authorization))?.userId,
			})
			return accepted ? status(204) : status('Too Many Requests')
		},
		{ body: ClientErrorReportSchema },
	)
