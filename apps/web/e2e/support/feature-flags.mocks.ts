import {
	API_PREFIX,
	FEATURE_FLAGS_ROUTES,
	type FeatureFlag,
	type FeatureFlagsResponse,
} from '@my-time/contracts'
import type { Page } from '@playwright/test'

export const API_FEATURE_FLAGS = new RegExp(
	`${API_PREFIX}${FEATURE_FLAGS_ROUTES.prefix}/?$`,
)

/** Stubs `/feature-flags`; every flag is off unless listed. */
export async function mockFeatureFlags(
	page: Page,
	enabled: FeatureFlag[] = [],
) {
	const body: FeatureFlagsResponse = { enabled }
	await page.route(API_FEATURE_FLAGS, (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify(body),
		}),
	)
}
