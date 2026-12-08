import {
	BlockListEditor,
	ExtensionPanel,
	ExtensionStatusBadge,
	SITE_BLOCKING_TEST_IDS as SB,
} from '@/features/site-blocking'
import { useIsMobileDevice } from '@/shared/lib/use-is-mobile-device'
import { SiteBlockingLayout } from './site-blocking-layout'

export function SiteBlockingPage() {
	const isMobileDevice = useIsMobileDevice()

	return (
		<SiteBlockingLayout
			testId={SB.page}
			badge={!isMobileDevice && <ExtensionStatusBadge />}
		>
			{!isMobileDevice && <ExtensionPanel />}
			<BlockListEditor />
		</SiteBlockingLayout>
	)
}
