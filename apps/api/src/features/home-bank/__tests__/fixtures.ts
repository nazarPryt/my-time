import { treaty } from '@elysiajs/eden'
import {
	AuthResponseSchema,
	type BankCategory,
	BankCategoryListSchema,
	type CreateBankAccountRequest,
	type CreateBankSubscriptionRequest,
	type CreateBankTransactionRequest,
} from '@my-time/contracts'
import { featureFlags, MemoryFeatureFlagProvider } from '@shared/feature-flags'
import { parseISO, subDays } from 'date-fns'
import { app } from '@/app'
import { bankAccountsService, bankTransactionsService } from '../service'
import { bankSubscriptionsService } from '../subscription-service'

// Not exported: Eden's inferred client type isn't nameable across files (TS2883).
const api = treaty(app, { parseDate: false }).api.v1

if (!(featureFlags instanceof MemoryFeatureFlagProvider))
	throw new Error('tests expect FEATURE_FLAG_PROVIDER=memory')
export const flags = featureFlags

export type TestUser = {
	userId: string
	headers: { authorization: string }
}

/** Registers a user and turns home-bank on for them (pass `flag: false` to leave it off). */
export async function registerUser(
	email: string,
	{ flag = true } = {},
): Promise<TestUser> {
	const { data } = await api.auth.register.post({
		email,
		name: 'Home Bank User',
		password: 'password123',
	})
	const auth = AuthResponseSchema.parse(data)
	const userId = auth.user.id
	if (flag) {
		usersWithFlag.add(userId)
		flags.enable('home-bank', [...usersWithFlag])
	}
	return {
		userId,
		headers: { authorization: `Bearer ${auth.tokens.accessToken}` },
	}
}

const usersWithFlag = new Set<string>()

export function resetFlags() {
	usersWithFlag.clear()
	flags.reset()
}

/** Creates an account straight through the service (setup, not the thing under test). */
export async function seedAccount(
	userId: string,
	input: Partial<CreateBankAccountRequest> = {},
) {
	const result = await bankAccountsService.create(userId, {
		name: 'Main card',
		currency: 'EUR',
		openingBalanceMinor: 0,
		...input,
	})
	if (result.status !== 'created')
		throw new Error(`seedAccount: ${result.status}`)
	return result.account
}

export async function seedTransaction(
	userId: string,
	input: Partial<CreateBankTransactionRequest> & { accountId: string },
) {
	const result = await bankTransactionsService.create(userId, {
		categoryId: null,
		kind: 'expense',
		amountMinor: 1000,
		occurredOn: '2026-11-15',
		...input,
	})
	if (result.status !== 'saved')
		throw new Error(`seedTransaction: ${result.status}`)
	return result.transaction
}

export async function listCategories(user: TestUser): Promise<BankCategory[]> {
	const { data } = await api['home-bank'].categories.get({
		headers: user.headers,
	})
	return BankCategoryListSchema.parse(data)
}

export function categoryNamed(
	categories: BankCategory[],
	name: string,
	kind: BankCategory['kind'],
): BankCategory {
	const category = categories.find((c) => c.name === name && c.kind === kind)
	if (!category) throw new Error(`no ${kind} category ${name}`)
	return category
}

/**
 * Creates a subscription through the service as if on the day before its
 * first charge (so nothing is charged yet); pass `now` to pick another day.
 */
export async function seedSubscription(
	userId: string,
	input: Partial<CreateBankSubscriptionRequest> & {
		accountId: string
		nextDueOn: string
	},
	now: Date = subDays(parseISO(`${input.nextDueOn}T12:00:00`), 1),
) {
	const result = await bankSubscriptionsService.create(
		userId,
		{
			name: 'VPS',
			categoryId: null,
			amountMinor: 500,
			unit: 'month',
			every: 1,
			...input,
		},
		now,
	)
	if (result.status !== 'saved')
		throw new Error(`seedSubscription: ${result.status}`)
	return result.subscription
}
