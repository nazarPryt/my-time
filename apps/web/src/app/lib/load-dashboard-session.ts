import { DesktopPairingIdSchema } from '@my-time/contracts'
import type { ParsedLocation } from '@tanstack/react-router'
import { redirect } from '@tanstack/react-router'
import { fetchMe } from '@/features/auth/shared/api'
import { fetchFeatureFlags } from '@/features/feature-flags'
import { tokenStorage } from '@/shared/lib/token-storage'

/**
 * The dashboard's `beforeLoad`: checks the session and loads the user's
 * feature flags in parallel. Without a valid session it clears the tokens and
 * redirects to login. Runs on every dashboard navigation, so a flag flipped
 * in Unleash shows up on the next navigation or refresh.
 */
export async function loadDashboardSession(location: ParsedLocation) {
	const [{ error }, featureFlags] = await Promise.all([
		fetchMe(),
		fetchFeatureFlags(),
	])
	if (error) redirectToLogin(location)
	return { featureFlags }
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
