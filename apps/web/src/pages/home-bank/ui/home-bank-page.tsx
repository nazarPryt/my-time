import { HOME_BANK_TEST_IDS, HomeBankWidget } from '@/features/home-bank'
import { HomeBankLayout } from './home-bank-layout'

export function HomeBankPage() {
	return (
		<HomeBankLayout testId={HOME_BANK_TEST_IDS.page}>
			<HomeBankWidget />
		</HomeBankLayout>
	)
}
