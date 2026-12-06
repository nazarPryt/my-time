import {
	API_PREFIX,
	DEFAULT_USER_SETTINGS,
	type HomeBankLayout,
	type UpdateTimeZoneRequest,
	type UpdateUserSettingsRequest,
	USER_SETTINGS_ROUTES,
	type UserSettings,
} from '@my-time/contracts'
import type { Page, Request } from '@playwright/test'

export const API_USER_SETTINGS = new RegExp(
	`${API_PREFIX}${USER_SETTINGS_ROUTES.prefix}/?$`,
)

/**
 * Stubs GET/PATCH `/settings`. PATCH applies the change and answers with the
 * result; each PATCH is recorded in the returned array so specs can assert it.
 * Calling it again in a spec replaces the earlier stub.
 */
export async function mockUserSettings(
	page: Page,
	settings: UserSettings = DEFAULT_USER_SETTINGS,
) {
	let current = settings
	const patches: Request[] = []
	await page.route(API_USER_SETTINGS, (route) => {
		const request = route.request()
		if (request.method() === 'PATCH') {
			patches.push(request)
			const change = request.postDataJSON() as UpdateUserSettingsRequest
			current = {
				...current,
				homeBank: { ...current.homeBank, ...change.homeBank },
			}
		}
		return route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(current),
		})
	})
	return patches
}

/** Opens Home Bank in `layout`, as if the user had picked it in Settings. */
export function mockHomeBankLayout(page: Page, layout: HomeBankLayout) {
	return mockUserSettings(page, { homeBank: { layout } })
}

export const API_TIME_ZONE = `**${API_PREFIX}${USER_SETTINGS_ROUTES.prefix}${USER_SETTINGS_ROUTES.timeZone}`

/**
 * Stubs PUT `/settings/time-zone`: saves whatever is sent. Each body is
 * recorded in the returned array.
 */
export async function mockTimeZoneUpdate(page: Page) {
	const saved: UpdateTimeZoneRequest[] = []
	await page.route(API_TIME_ZONE, (route) => {
		const change = route.request().postDataJSON() as UpdateTimeZoneRequest
		saved.push(change)
		return route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(change),
		})
	})
	return saved
}
