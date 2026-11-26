import { mockAuth } from './auth.mocks'
import { test as base } from './base.fixtures'
import { mockFeatureFlags } from './feature-flags.mocks'
import { mockReleasesSeen } from './releases.mocks'

/**
 * Base fixture for every dashboard tab: overrides `page` so `/auth/me`
 * always resolves as logged-in before the test body runs. A test that needs
 * to exercise the unauthenticated path re-routes `API_ME` itself. Release
 * notes default to already seen, so the shell shows no "What's new" dot.
 * Every feature flag is off; a spec turns one on by re-routing `API_FEATURE_FLAGS`.
 */
export const test = base.extend({
	page: async ({ page }, use) => {
		await mockAuth(page)
		await mockReleasesSeen(page)
		await mockFeatureFlags(page)
		await use(page)
	},
})

export { expect } from './base.fixtures'
