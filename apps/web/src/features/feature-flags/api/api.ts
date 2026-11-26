import type { FeatureFlag } from '@my-time/contracts'
import { api } from '@/shared/lib/api'

/** Enabled flags for the current user; none when the request fails. Never throws. */
export async function fetchFeatureFlags(): Promise<FeatureFlag[]> {
	try {
		const { data, error } = await api['feature-flags'].get()
		if (error || !data) return []
		return data.enabled
	} catch {
		return []
	}
}
