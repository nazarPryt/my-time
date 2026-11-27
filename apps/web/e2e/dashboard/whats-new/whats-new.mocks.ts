import type { Page } from '@playwright/test'
import {
	API_RELEASES_SEEN,
	mockReleasesSeen,
} from '../../support/releases.mocks'
import { mockSettingsNavigation } from '../settings/settings.mocks'

export { LATEST_RELEASE } from '../../support/releases.mocks'

/** The shell is tested on Settings, the tab with the fewest API calls. */
export async function mockWhatsNewPage(
	page: Page,
	lastSeenVersion: string | null,
) {
	await mockSettingsNavigation(page)
	return mockReleasesSeen(page, lastSeenVersion)
}

/** Holds the next PUT `/releases/seen` until `fail()`, which answers 500. */
export async function holdFailingSeenSave(page: Page) {
	let fail!: () => void
	const failed = new Promise<void>((resolve) => {
		fail = resolve
	})
	await page.route(API_RELEASES_SEEN, async (route) => {
		if (route.request().method() !== 'PUT') return route.fallback()
		await failed
		return route.fulfill({
			status: 500,
			contentType: 'application/json',
			body: JSON.stringify({ message: 'Internal Server Error' }),
		})
	})
	return { fail: () => fail() }
}
