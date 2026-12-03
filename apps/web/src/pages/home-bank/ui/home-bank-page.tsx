import { HOME_BANK_TEST_IDS, HomeBankWidget } from '@/features/home-bank'
import { useUserSettings } from '@/features/user-settings'
import { HomeBankLayout } from './home-bank-layout'

export function HomeBankPage() {
	const settings = useUserSettings()

	return (
		<HomeBankLayout testId={HOME_BANK_TEST_IDS.page}>
			<HomeBankWidget layout={settings?.homeBank.layout ?? null} />
		</HomeBankLayout>
	)
}
