import {
	FEATURE_FLAGS,
	type FeatureFlag,
	FeatureFlagSchema,
} from '@my-time/contracts'
import { API_CONFIG } from '../api-config'
import { logger } from '../logger'
import { featureFlagProviderUp } from '../metrics'
import { MemoryFeatureFlagProvider } from './memory-provider'
import type { FeatureFlagProvider } from './types'
import { UnleashFeatureFlagProvider } from './unleash-provider'

function createProvider(): FeatureFlagProvider {
	if (
		API_CONFIG.FEATURE_FLAG_PROVIDER === 'unleash' &&
		API_CONFIG.UNLEASH_URL &&
		API_CONFIG.UNLEASH_API_TOKEN
	) {
		return new UnleashFeatureFlagProvider({
			url: API_CONFIG.UNLEASH_URL,
			apiToken: API_CONFIG.UNLEASH_API_TOKEN,
		})
	}
	return new MemoryFeatureFlagProvider(parseEnabledFlags())
}

function parseEnabledFlags(): FeatureFlag[] {
	const flags: FeatureFlag[] = []
	for (const name of API_CONFIG.FEATURE_FLAGS_ENABLED) {
		const parsed = FeatureFlagSchema.safeParse(name)
		if (parsed.success) flags.push(parsed.data)
		else logger.warn({ flag: name }, 'unknown flag in FEATURE_FLAGS_ENABLED')
	}
	return flags
}

export const featureFlags: FeatureFlagProvider = createProvider()

export async function startFeatureFlags(): Promise<void> {
	await featureFlags.start()
	if (featureFlags.name === 'memory') {
		featureFlagProviderUp.set({ provider: featureFlags.name }, 1)
		logger.info(
			{ provider: featureFlags.name },
			'feature flag provider started',
		)
	}
}

export function getEnabledFlags(userId: string): FeatureFlag[] {
	return FEATURE_FLAGS.filter((flag) =>
		featureFlags.isEnabled(flag, { userId }),
	)
}
