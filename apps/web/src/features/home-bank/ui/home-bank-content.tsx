import type { DeleteActions } from '../model/use-delete-actions'
import type { HomeBank } from '../model/use-home-bank'
import type { HomeBankDialogs } from '../model/use-home-bank-dialogs'
import { HOME_BANK_TEST_IDS as T } from '../test-ids'
import { ErrorWithRetry } from './error-with-retry'
import { FirstAccountCard } from './first-account-card'
import { HomeBankOverview } from './home-bank-overview'
import { HomeBankSkeleton } from './home-bank-skeleton'

interface Props {
	bank: HomeBank
	deletes: DeleteActions
	dialogs: HomeBankDialogs
}

export function HomeBankContent({ bank, deletes, dialogs }: Props) {
	if (bank.status === 'loading') return <HomeBankSkeleton />

	if (bank.status === 'error') {
		return (
			<ErrorWithRetry
				testId={T.error}
				retryTestId={T.retry}
				onRetry={bank.retry}
			>
				{bank.error}
			</ErrorWithRetry>
		)
	}

	if (bank.accounts.length === 0) return <FirstAccountCard />

	return <HomeBankOverview bank={bank} deletes={deletes} dialogs={dialogs} />
}
