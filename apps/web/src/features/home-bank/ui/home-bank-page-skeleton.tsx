import { HomeBankLayout } from './home-bank-layout'
import { HomeBankSkeleton } from './home-bank-skeleton'

/** The widget as it looks while loading, for screens that can't run its queries yet. */
export function HomeBankPageSkeleton() {
	return (
		<HomeBankLayout>
			<HomeBankSkeleton />
		</HomeBankLayout>
	)
}
