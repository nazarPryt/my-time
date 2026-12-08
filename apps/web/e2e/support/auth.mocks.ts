import type { MeResponse } from '@my-time/contracts'
import { API_PREFIX, AUTH_ROUTES } from '@my-time/contracts'
import type { Page } from '@playwright/test'

export const API_ME = `**${API_PREFIX}${AUTH_ROUTES.prefix}${AUTH_ROUTES.me}`

/** The browser runs on this host, so its timezone is the same one. */
export const HOST_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone

/** In auto mode on the device's own timezone: nothing to sync on load. */
export const MOCK_USER: MeResponse = {
	id: 'user-1',
	email: 'test@example.com',
	name: 'Test User',
	timeZone: HOST_TIME_ZONE,
	timeZoneMode: 'auto',
}

/** Stubs the auth guard's `/auth/me` check as a successful login. */
export async function mockAuth(page: Page, user = MOCK_USER) {
	await page.route(API_ME, (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(user),
		}),
	)
}

/** Holds `/auth/me` until `release()`, keeping the dashboard on its pending screen. */
export async function holdAuth(page: Page, user = MOCK_USER) {
	let release = () => {}
	const released = new Promise<void>((resolve) => {
		release = resolve
	})
	await page.route(API_ME, async (route) => {
		await released
		await route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(user),
		})
	})
	return { release }
}
