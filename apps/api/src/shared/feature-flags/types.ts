import type { FeatureFlag } from '@my-time/contracts'
import type { FeatureFlagProviderName } from '../metrics'

export type FlagContext = { userId: string }

/**
 * The only thing the rest of the API knows about feature flags. Swapping
 * Unleash for another service means writing one new implementation of this.
 */
export interface FeatureFlagProvider {
	readonly name: FeatureFlagProviderName
	/** Reads a local cache, so it is cheap to call on every request. */
	isEnabled(flag: FeatureFlag, ctx: FlagContext): boolean
	/** Called whenever flag definitions change; returns an unsubscribe function. */
	onChange(listener: () => void): () => void
	start(): Promise<void>
	stop(): Promise<void>
}
