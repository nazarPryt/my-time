/** What the page says when the API gives no reason of its own. */
export const ERRORS = {
	load: 'Could not load Home Bank. Try again in a moment.',
	month: 'Could not load this month. Try again.',
	balances: 'Could not update the balances. Reload the page.',
	saveAccount: 'Could not save the account. Try again.',
	deleteAccount: 'Could not delete the account. Try again.',
	saveCategory: 'Could not add the category. Try again.',
	saveTransaction: 'Could not save the transaction. Try again.',
	deleteTransaction: 'Could not delete the transaction. Try again.',
	subscriptions: 'Could not load your subscriptions. Try again.',
	saveSubscription: 'Could not save the subscription. Try again.',
	cancelSubscription: 'Could not cancel the subscription. Try again.',
	deleteSubscription: 'Could not delete the subscription. Try again.',
	telegramLink: 'Could not start the Telegram connection. Try again.',
	telegramDisconnect: 'Could not disconnect Telegram. Try again.',
} as const
