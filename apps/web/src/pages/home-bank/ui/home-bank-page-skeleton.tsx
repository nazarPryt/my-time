import { HomeBankSkeleton } from '@/features/home-bank'
import { HomeBankLayout } from './home-bank-layout'

export function HomeBankPageSkeleton() {
	return (
		<HomeBankLayout>
			<HomeBankSkeleton />
		</HomeBankLayout>
	)
}
