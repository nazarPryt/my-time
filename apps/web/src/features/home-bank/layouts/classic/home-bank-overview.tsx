import type { DeleteActions } from '../../model/use-delete-actions'
import type { HomeBank } from '../../model/use-home-bank'
import type { HomeBankDialogs } from '../../model/use-home-bank-dialogs'
import type { Subscriptions } from '../../model/use-subscriptions'
import { HOME_BANK_TEST_IDS as T } from '../../test-ids'
import { ErrorWithRetry } from '../../ui/error-with-retry'
import { AccountCards } from './account-cards'
import { MonthSection } from './month-section'
import { SubscriptionsSection } from './subscriptions-section'
import { TransactionList } from './transaction-list'

interface Props {
	bank: HomeBank
	deletes: DeleteActions
	dialogs: HomeBankDialogs
	subscriptions: Subscriptions
}

export function HomeBankOverview({
	bank,
	deletes,
	dialogs,
	subscriptions,
}: Props) {
	const inlineError = bank.error ?? deletes.error

	return (
		<>
			<AccountCards
				accounts={bank.accounts}
				onAdd={() => dialogs.account.open('create')}
				onRename={dialogs.account.open}
				onDelete={dialogs.deleteAccount.open}
			/>
			<SubscriptionsSection subscriptions={subscriptions} />
			<MonthSection bank={bank} />
			{inlineError && (
				<p
					data-testid={bank.error ? T.error : T.actionError}
					role="alert"
					className="text-sm text-destructive"
				>
					{inlineError}
				</p>
			)}
			{bank.monthError && (
				<ErrorWithRetry
					testId={T.monthError}
					retryTestId={T.retryMonth}
					retrying={bank.retryingMonth}
					onRetry={bank.retryMonth}
				>
					{bank.monthError}
				</ErrorWithRetry>
			)}
			{bank.transactions && (
				<TransactionList
					month={bank.month}
					transactions={bank.transactions}
					accounts={bank.accounts}
					categories={bank.categories}
					loading={bank.monthDimmed}
					onAdd={() => dialogs.transaction.open('add')}
					onEdit={dialogs.transaction.open}
					onDelete={dialogs.deleteTransaction.open}
				/>
			)}
		</>
	)
}
