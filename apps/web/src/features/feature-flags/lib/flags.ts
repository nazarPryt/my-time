import type { FeatureFlag } from '@my-time/contracts'

export function isFeatureEnabled(
	enabled: readonly FeatureFlag[],
	flag: FeatureFlag,
): boolean {
	return enabled.includes(flag)
}

/** Drops items whose flag is off; items without a flag always stay. */
export function filterByFeatureFlags<T extends { flag?: FeatureFlag }>(
	items: readonly T[],
	enabled: readonly FeatureFlag[],
): T[] {
	return items.filter(
		(item) => !item.flag || isFeatureEnabled(enabled, item.flag),
	)
}
