import type {
	CreateBankAccountRequest,
	CreateBankCategoryRequest,
	CreateBankSubscriptionRequest,
	CreateBankTransactionRequest,
	UpdateBankSubscriptionRequest,
} from '@my-time/contracts'
import { api } from '@/shared/lib/api'
import { apiMutationOptions } from '@/shared/lib/query'

const bank = api['home-bank']

/** `id: null` adds a new transaction; an id updates that one. */
type SaveTransaction = { id: string | null; body: CreateBankTransactionRequest }

/** Adding sends every field; editing sends only what changed (a new date or schedule re-anchors). */
type SaveSubscription =
	| { id: null; body: CreateBankSubscriptionRequest }
	| { id: string; body: UpdateBankSubscriptionRequest }

export const homeBankMutations = {
	createAccount: apiMutationOptions((body: CreateBankAccountRequest) =>
		bank.accounts.post(body),
	),
	renameAccount: apiMutationOptions(
		({ id, name }: { id: string; name: string }) =>
			bank.accounts({ id }).patch({ name }),
	),
	deleteAccount: apiMutationOptions((id: string) =>
		bank.accounts({ id }).delete(),
	),
	createCategory: apiMutationOptions((body: CreateBankCategoryRequest) =>
		bank.categories.post(body),
	),
	saveTransaction: apiMutationOptions(({ id, body }: SaveTransaction) =>
		id ? bank.transactions({ id }).patch(body) : bank.transactions.post(body),
	),
	deleteTransaction: apiMutationOptions((id: string) =>
		bank.transactions({ id }).delete(),
	),
	saveSubscription: apiMutationOptions((save: SaveSubscription) =>
		save.id === null
			? bank.subscriptions.post(save.body)
			: bank.subscriptions({ id: save.id }).patch(save.body),
	),
	cancelSubscription: apiMutationOptions((id: string) =>
		bank.subscriptions({ id }).cancel.post(),
	),
	deleteSubscription: apiMutationOptions((id: string) =>
		bank.subscriptions({ id }).delete(),
	),
	createTelegramLink: apiMutationOptions(() => bank.telegram.link.post()),
	disconnectTelegram: apiMutationOptions(() => bank.telegram.delete()),
}
