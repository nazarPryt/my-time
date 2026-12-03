import {
	UpdateUserSettingsRequestSchema,
	USER_SETTINGS_ROUTES,
	UserSettingsSchema,
} from '@my-time/contracts'
import { authMacro } from '@shared/auth-macro'
import { Elysia } from 'elysia'
import { userSettingsService } from './service'

export const userSettingsPlugin = new Elysia({
	prefix: USER_SETTINGS_ROUTES.prefix,
})
	.use(authMacro)
	.guard({ auth: true }, (app) =>
		app
			.get(
				USER_SETTINGS_ROUTES.root,
				({ userId }) => userSettingsService.get(userId),
				{ response: { 200: UserSettingsSchema } },
			)
			.patch(
				USER_SETTINGS_ROUTES.root,
				({ userId, body }) => userSettingsService.update(userId, body),
				{
					body: UpdateUserSettingsRequestSchema,
					response: { 200: UserSettingsSchema },
				},
			),
	)
