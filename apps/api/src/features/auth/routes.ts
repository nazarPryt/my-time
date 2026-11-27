import {
	AUTH_ERRORS,
	AUTH_ROUTES,
	AuthErrorSchema,
	AuthResponseSchema,
	DesktopPairingApproveResponseSchema,
	DesktopPairingInfoSchema,
	DesktopPairingPollRequestSchema,
	DesktopPairingPollSchema,
	DesktopPairingRequestSchema,
	DesktopPairingStartSchema,
	ExchangeExtensionTokenRequestSchema,
	ExtensionRefreshRequestSchema,
	ExtensionTokenResponseSchema,
	LoginRequestSchema,
	MeResponseSchema,
	REFRESH_TOKEN_COOKIE,
	RefreshResponseSchema,
	RefreshTokenCookieSchema,
	RegisterRequestSchema,
	TokenPairSchema,
} from '@my-time/contracts'
import { authMacro } from '@shared/auth-macro'
import { jwtPlugin } from '@shared/jwt'
import { Elysia } from 'elysia'
import {
	NO_STORE_HEADERS,
	REFRESH_COOKIE_OPTIONS,
	UNKNOWN_CLIENT_ADDRESS,
} from './constants'
import { desktopPairingService } from './desktop-pairing'
import { toAuthResponse } from './lib/responses'
import { authService } from './service'

export const authPlugin = new Elysia({ prefix: AUTH_ROUTES.prefix })
	.use(jwtPlugin)
	.use(authMacro)
	.post(
		AUTH_ROUTES.register,
		async ({ body, jwt, status, cookie }) => {
			const result = await authService.register(jwt, body)
			if (!result.ok) return status('Conflict', AUTH_ERRORS.EMAIL_TAKEN)
			cookie[REFRESH_TOKEN_COOKIE].set({
				value: result.tokens.refreshToken,
				...REFRESH_COOKIE_OPTIONS,
			})
			return toAuthResponse(result.user, result.tokens)
		},
		{
			body: RegisterRequestSchema,
			response: { 200: AuthResponseSchema, 409: AuthErrorSchema },
		},
	)
	.post(
		AUTH_ROUTES.login,
		async ({ body, jwt, status, cookie }) => {
			const result = await authService.login(jwt, body)
			if (!result.ok)
				return status('Unauthorized', AUTH_ERRORS.INVALID_CREDENTIALS)
			cookie[REFRESH_TOKEN_COOKIE].set({
				value: result.tokens.refreshToken,
				...REFRESH_COOKIE_OPTIONS,
			})
			return toAuthResponse(result.user, result.tokens)
		},
		{
			body: LoginRequestSchema,
			response: { 200: AuthResponseSchema, 401: AuthErrorSchema },
		},
	)
	.post(
		AUTH_ROUTES.refresh,
		async ({ jwt, status, cookie }) => {
			const refreshCookie = cookie[REFRESH_TOKEN_COOKIE]
			if (!refreshCookie.value)
				return status('Unauthorized', AUTH_ERRORS.INVALID_TOKEN)
			const result = await authService.refreshTokens(jwt, refreshCookie.value)
			if (!result.ok) return status('Unauthorized', AUTH_ERRORS.INVALID_TOKEN)
			refreshCookie.set({
				value: result.tokens.refreshToken,
				...REFRESH_COOKIE_OPTIONS,
			})
			return { tokens: { accessToken: result.tokens.accessToken } }
		},
		{
			cookie: RefreshTokenCookieSchema,
			response: { 200: RefreshResponseSchema, 401: AuthErrorSchema },
		},
	)
	.post(
		AUTH_ROUTES.logout,
		async ({ cookie }) => {
			const refreshCookie = cookie[REFRESH_TOKEN_COOKIE]
			await authService.logout(refreshCookie.value)
			refreshCookie.remove()
		},
		{ cookie: RefreshTokenCookieSchema },
	)
	.guard({ auth: true }, (app) =>
		app
			.get(
				AUTH_ROUTES.me,
				async ({ userId, status }) =>
					(await authService.getById(userId)) ??
					status('Unauthorized', AUTH_ERRORS.UNAUTHORIZED),
				{
					response: { 200: MeResponseSchema, 401: AuthErrorSchema },
				},
			)
			// Short-lived one-time token for passwordless extension login; the
			// caller must already be signed in on the web.
			.post(
				AUTH_ROUTES.extensionToken,
				async ({ userId }) => ({
					token: await authService.createExtensionToken(userId),
				}),
				{
					response: {
						200: ExtensionTokenResponseSchema,
						401: AuthErrorSchema,
					},
				},
			),
	)
	.guard(
		{
			beforeHandle({ set }) {
				Object.assign(set.headers, NO_STORE_HEADERS)
			},
		},
		(app) =>
			app
				.post(
					AUTH_ROUTES.desktopPairingStart,
					async ({ request, server, status }) =>
						(await desktopPairingService.start(
							server?.requestIP(request)?.address ?? UNKNOWN_CLIENT_ADDRESS,
						)) ??
						status(
							'Too Many Requests',
							AUTH_ERRORS.DESKTOP_PAIRING_RATE_LIMITED,
						),
					{
						response: {
							200: DesktopPairingStartSchema,
							429: AuthErrorSchema,
						},
					},
				)
				.post(
					AUTH_ROUTES.desktopPairingInfo,
					async ({ body, status }) =>
						(await desktopPairingService.info(body.requestId)) ??
						status('Not Found', AUTH_ERRORS.DESKTOP_PAIRING_EXPIRED),
					{
						auth: true,
						body: DesktopPairingRequestSchema,
						response: {
							200: DesktopPairingInfoSchema,
							404: AuthErrorSchema,
						},
					},
				)
				.post(
					AUTH_ROUTES.desktopPairingApprove,
					async ({ body, userId, status }) =>
						(await desktopPairingService.approve(body.requestId, userId))
							? { connected: true as const }
							: status('Not Found', AUTH_ERRORS.DESKTOP_PAIRING_NOT_APPROVABLE),
					{
						auth: true,
						body: DesktopPairingRequestSchema,
						response: {
							200: DesktopPairingApproveResponseSchema,
							404: AuthErrorSchema,
						},
					},
				)
				.post(
					AUTH_ROUTES.desktopPairingPoll,
					async ({ body, jwt }) =>
						desktopPairingService.poll(jwt, body.requestId, body.deviceSecret),
					{
						body: DesktopPairingPollRequestSchema,
						response: DesktopPairingPollSchema,
					},
				),
	)
	// Extension and desktop clients have no cookies: both tokens travel in the body.
	.post(
		AUTH_ROUTES.exchangeExtensionToken,
		async ({ body, jwt, status }) =>
			(await authService.exchangeExtensionToken(jwt, body.token)) ??
			status('Unauthorized', AUTH_ERRORS.INVALID_TOKEN),
		{
			body: ExchangeExtensionTokenRequestSchema,
			response: { 200: TokenPairSchema, 401: AuthErrorSchema },
		},
	)
	.post(
		AUTH_ROUTES.loginExtension,
		async ({ body, jwt, status }) => {
			const result = await authService.login(jwt, body)
			return result.ok
				? result.tokens
				: status('Unauthorized', AUTH_ERRORS.INVALID_CREDENTIALS)
		},
		{
			body: LoginRequestSchema,
			response: { 200: TokenPairSchema, 401: AuthErrorSchema },
		},
	)
	.post(
		AUTH_ROUTES.refreshExtension,
		async ({ body, jwt, status }) => {
			const result = await authService.refreshTokens(jwt, body.refreshToken)
			return result.ok
				? result.tokens
				: status('Unauthorized', AUTH_ERRORS.INVALID_TOKEN)
		},
		{
			body: ExtensionRefreshRequestSchema,
			response: { 200: TokenPairSchema, 401: AuthErrorSchema },
		},
	)
