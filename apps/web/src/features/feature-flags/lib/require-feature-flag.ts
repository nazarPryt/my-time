import type { FeatureFlag } from '@my-time/contracts'
import { redirect } from '@tanstack/react-router'
import { isFeatureEnabled } from './flags'

/**
 * For a flagged route's `beforeLoad`: sends a hand-typed URL back to the
 * dashboard while the flag is off. The API guard is what protects the data.
 */
export function requireFeatureFlag(
	enabled: readonly FeatureFlag[],
	flag: FeatureFlag,
): void {
	if (!isFeatureEnabled(enabled, flag)) throw redirect({ to: '/dashboard' })
}
