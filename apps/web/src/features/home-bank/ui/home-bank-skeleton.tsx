import type { HomeBankLayout } from '@my-time/contracts'
import { DEFAULT_HOME_BANK_LAYOUT } from '@my-time/contracts'
import { SkeletonStatus } from '@/shared/ui/skeleton'
import { findLayout } from '../layouts/registry'
import { readLastLayout } from '../lib/last-layout'
import { HOME_BANK_TEST_IDS } from '../test-ids'

interface Props {
	/** The layout about to show; null while the setting loads. */
	layout?: HomeBankLayout | null
}

/**
 * The loading shape of the layout about to show. Before the saved setting
 * arrives (a cold load) it guesses the one this browser showed last.
 */
export function HomeBankSkeleton({ layout = null }: Props) {
	const { id, Skeleton } = findLayout(
		layout ?? readLastLayout() ?? DEFAULT_HOME_BANK_LAYOUT,
	)

	return (
		<SkeletonStatus
			label="Loading Home Bank…"
			data-testid={HOME_BANK_TEST_IDS.loading}
			data-layout={id}
		>
			<Skeleton />
		</SkeletonStatus>
	)
}
