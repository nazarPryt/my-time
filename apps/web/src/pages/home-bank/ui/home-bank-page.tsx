import {
	HOME_BANK_TEST_IDS,
	HomeBankLayoutSwitcher,
	HomeBankTelegramBadge,
	HomeBankWidget,
} from '@/features/home-bank'
import {
	useUpdateUserSettings,
	useUserSettings,
} from '@/features/user-settings'
import { toast } from '@/shared/ui/toaster'
import { HomeBankLayout } from './home-bank-layout'

export function HomeBankPage() {
	const settings = useUserSettings()
	const update = useUpdateUserSettings()

	const layout = settings?.homeBank.layout ?? null

	return (
		<HomeBankLayout
			testId={HOME_BANK_TEST_IDS.page}
			actions={
				<div className="flex items-center gap-2">
					<HomeBankTelegramBadge />
					{layout && (
						<HomeBankLayoutSwitcher
							value={layout}
							onChange={(next) =>
								update.mutate(
									{ homeBank: { layout: next } },
									{
										onError: () =>
											toast.error(
												"Couldn't save the layout. Check your connection and try again.",
											),
									},
								)
							}
						/>
					)}
				</div>
			}
		>
			<HomeBankWidget layout={layout} />
		</HomeBankLayout>
	)
}
