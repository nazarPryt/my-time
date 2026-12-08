import type { FeatureFlag } from '@my-time/contracts'
import { DesktopPairingIdSchema } from '@my-time/contracts'
import type { ParsedLocation } from '@tanstack/react-router'
import { redirect } from '@tanstack/react-router'
import { featureFlagsQueries } from '@/features/feature-flags'
import { accountQueries } from '@/shared/lib/account'
import { setErrorReportingUser } from '@/shared/lib/error-reporting'
import { tokenStorage } from '@/shared/lib/token-storage'
import { queryClient } from './query-client'

/**
 * The dashboard's `beforeLoad`: checks the session and loads the user's
 * feature flags in parallel. Without a valid session it clears the tokens and
 * redirects to login. Both come from the cache while fresh (30 s), so a flag
 * flipped in Unleash shows up on a navigation after that, or on refresh.
 */
export async function loadDashboardSession(location: ParsedLocation) {
	const [signedIn, featureFlags] = await Promise.all([
		queryClient.fetchQuery(accountQueries.me()).then(
			(me) => {
				setErrorReportingUser(me.id)
				return true
			},
			() => false,
		),
		loadFeatureFlags(),
	])
	if (!signedIn) redirectToLogin(location)
	return { featureFlags }
}

/** None when the request fails: a flag only ever hides things. */
function loadFeatureFlags(): Promise<FeatureFlag[]> {
	return queryClient.fetchQuery(featureFlagsQueries.enabled()).then(
		({ enabled }) => enabled,
		() => [],
	)
}

function redirectToLogin(location: ParsedLocation): never {
	tokenStorage.clear()
	throw redirect({
		to: '/auth/login',
		search: { desktopRequest: getDesktopRequest(location) },
	})
}

// Keeps a desktop pairing request alive through login, so the user lands back on it.
function getDesktopRequest(location: ParsedLocation): string | undefined {
	if (location.pathname !== '/dashboard/time-tracker') return undefined
	const value = new URLSearchParams(location.searchStr).get('desktopRequest')
	return DesktopPairingIdSchema.safeParse(value).data
}
