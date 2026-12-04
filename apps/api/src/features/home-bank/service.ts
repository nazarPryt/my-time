import { db } from '@db'
import type {
	BankAccount,
	BankAccountList,
	BankCategory,
	BankCategoryList,
	BankMonthSummary,
	BankTransaction,
	BankTransactionKind,
	BankTransactionList,
	BankTransactionSource,
	CreateBankAccountRequest,
	CreateBankCategoryRequest,
	CreateBankTransactionRequest,
	HomeBankTelegramLink,
	HomeBankTelegramStatus,
	Month,
	UpdateBankTransactionRequest,
} from '@my-time/contracts'
import { featureFlags } from '@shared/feature-flags'
import { logger } from '@shared/logger'
import {
	type BankTransactionAction,
	bankTransactionsTotal,
} from '@shared/metrics'
import { addMilliseconds } from 'date-fns'
import { TELEGRAM_LINK_TTL_MS } from './constants'
import { monthRange } from './lib/month-range'
import {
	hasPgErrorCode,
	PG_FOREIGN_KEY_VIOLATION,
	PG_UNIQUE_VIOLATION,
} from './lib/pg-error'
import {
	toAccountResponse,
	toCategoryResponse,
	toTransactionResponse,
} from './lib/responses'
import { STARTER_CATEGORIES } from './lib/starter-categories'
import {
	bankAccountsRepository,
	bankCategoriesRepository,
	bankSubscriptionsRepository,
	bankTelegramLinksRepository,
	bankTransactionsRepository,
} from './repository'
import {
	buildHomeBankDeepLink,
	isHomeBankBotRunning,
} from './telegram/bot-identity'
import type { BankTransactionRecord } from './types'

// Logs and metrics carry ids and kinds only, never amounts, notes or names.

type CreateAccountResult =
	| { status: 'created'; account: BankAccount }
	| { status: 'name-taken' }

type RenameAccountResult =
	| { status: 'updated'; account: BankAccount }
	| { status: 'not-found' }
	| { status: 'name-taken' }

type DeleteAccountResult =
	| { status: 'deleted' }
	| { status: 'not-found' }
	| { status: 'not-empty' }
	| { status: 'has-subscriptions' }

type CreateCategoryResult =
	| { status: 'created'; category: BankCategory }
	| { status: 'name-taken' }

export type ReferenceProblem = 'invalid-account' | 'invalid-category'

type CreateTransactionResult =
	| { status: 'saved'; transaction: BankTransaction }
	| { status: ReferenceProblem }

type CreateTelegramTransactionResult =
	| CreateTransactionResult
	| { status: 'duplicate' }

type UpdateTransactionResult = CreateTransactionResult | { status: 'not-found' }

type DeleteTransactionResult = { status: 'deleted' } | { status: 'not-found' }

async function findAccount(userId: string, accountId: string) {
	const [row] = await bankAccountsRepository.listWithBalances(userId, accountId)
	return row ? toAccountResponse(row.account, row.movedMinor) : null
}

/** The account and the category must be the user's, and the category of the same kind. */
export async function checkReferences(
	userId: string,
	accountId: string,
	categoryId: string | null,
	kind: BankTransactionKind,
): Promise<ReferenceProblem | null> {
	const account = await bankAccountsRepository.findById(userId, accountId)
	if (!account) return 'invalid-account'
	if (categoryId === null) return null
	const category = await bankCategoriesRepository.findById(userId, categoryId)
	if (!category || category.kind !== kind) return 'invalid-category'
	return null
}

export function recordTransaction(
	action: BankTransactionAction,
	transaction: BankTransactionRecord,
) {
	bankTransactionsTotal.inc({
		action,
		kind: transaction.kind,
		source: transaction.source,
	})
	logger.info(
		{
			userId: transaction.userId,
			transactionId: transaction.id,
			accountId: transaction.accountId,
			kind: transaction.kind,
			source: transaction.source,
		},
		`bank transaction ${action}`,
	)
}

export const bankAccountsService = {
	list: async (userId: string): Promise<BankAccountList> => {
		const rows = await bankAccountsRepository.listWithBalances(userId)
		return rows.map((row) => toAccountResponse(row.account, row.movedMinor))
	},

	/** The first account becomes the default, and brings the starter categories. */
	create: async (
		userId: string,
		input: CreateBankAccountRequest,
	): Promise<CreateAccountResult> => {
		const result = await db.transaction(async (tx) => {
			const isFirst =
				(await bankAccountsRepository.countByUser(userId, tx)) === 0
			const account = await bankAccountsRepository.create(
				{ userId, ...input, isDefault: isFirst },
				tx,
			)
			if (!account) return null
			const hasCategories =
				(await bankCategoriesRepository.countByUser(userId, tx)) > 0
			const seeded = hasCategories
				? []
				: await bankCategoriesRepository.createMany(
						userId,
						STARTER_CATEGORIES,
						tx,
					)
			return { account, seededCount: seeded.length }
		})
		if (!result) return { status: 'name-taken' }

		const { account, seededCount } = result
		logger.info(
			{ userId, accountId: account.id, currency: account.currency },
			'bank account created',
		)
		if (seededCount > 0)
			logger.info({ userId, count: seededCount }, 'bank categories seeded')
		return { status: 'created', account: toAccountResponse(account, 0) }
	},

	rename: async (
		userId: string,
		accountId: string,
		name: string,
	): Promise<RenameAccountResult> => {
		try {
			const renamed = await bankAccountsRepository.rename(
				userId,
				accountId,
				name,
			)
			if (!renamed) return { status: 'not-found' }
		} catch (error) {
			if (hasPgErrorCode(error, PG_UNIQUE_VIOLATION))
				return { status: 'name-taken' }
			throw error
		}
		const account = await findAccount(userId, accountId)
		if (!account) return { status: 'not-found' }
		logger.info({ userId, accountId }, 'bank account renamed')
		return { status: 'updated', account }
	},

	/**
	 * Only an empty account no subscription uses can go; if it was the
	 * default, the oldest one takes over.
	 */
	remove: async (
		userId: string,
		accountId: string,
	): Promise<DeleteAccountResult> => {
		try {
			const deleted = await db.transaction(async (tx) => {
				const subscriptions = await bankSubscriptionsRepository.countByAccount(
					userId,
					accountId,
					tx,
				)
				if (subscriptions > 0) return 'has-subscriptions' as const
				const account = await bankAccountsRepository.delete(
					userId,
					accountId,
					tx,
				)
				if (account?.isDefault)
					await bankAccountsRepository.promoteOldestToDefault(userId, tx)
				return account
			})
			if (deleted === 'has-subscriptions') return { status: deleted }
			if (!deleted) return { status: 'not-found' }
		} catch (error) {
			// The foreign key refuses to delete an account that has transactions.
			if (hasPgErrorCode(error, PG_FOREIGN_KEY_VIOLATION))
				return { status: 'not-empty' }
			throw error
		}
		logger.info({ userId, accountId }, 'bank account deleted')
		return { status: 'deleted' }
	},
}

export const bankCategoriesService = {
	list: async (userId: string): Promise<BankCategoryList> => {
		const categories = await bankCategoriesRepository.listByUser(userId)
		return categories.map(toCategoryResponse)
	},

	create: async (
		userId: string,
		input: CreateBankCategoryRequest,
	): Promise<CreateCategoryResult> => {
		const [category] = await bankCategoriesRepository.createMany(userId, [
			input,
		])
		if (!category) return { status: 'name-taken' }
		logger.info(
			{ userId, categoryId: category.id, kind: category.kind },
			'bank category created',
		)
		return { status: 'created', category: toCategoryResponse(category) }
	},
}

export const bankTransactionsService = {
	listMonth: async (
		userId: string,
		month: Month,
	): Promise<BankTransactionList> => {
		const { from, to } = monthRange(month)
		const transactions = await bankTransactionsRepository.listBetween(
			userId,
			from,
			to,
		)
		return transactions.map(toTransactionResponse)
	},

	create: async (
		userId: string,
		input: CreateBankTransactionRequest,
		source: BankTransactionSource = 'web',
		telegramMessageId: string | null = null,
	): Promise<CreateTransactionResult> => {
		const problem = await checkReferences(
			userId,
			input.accountId,
			input.categoryId,
			input.kind,
		)
		if (problem) return { status: problem }

		const transaction = await bankTransactionsRepository.create({
			userId,
			accountId: input.accountId,
			categoryId: input.categoryId,
			kind: input.kind,
			amountMinor: input.amountMinor,
			occurredOn: input.occurredOn,
			note: input.note || null,
			source,
			telegramMessageId,
		})
		recordTransaction('created', transaction)
		return { status: 'saved', transaction: toTransactionResponse(transaction) }
	},

	/** Telegram may deliver the same message twice; the second save is a `duplicate`. */
	createFromTelegram: async (
		userId: string,
		input: CreateBankTransactionRequest,
		telegramMessageId: string,
	): Promise<CreateTelegramTransactionResult> => {
		try {
			return await bankTransactionsService.create(
				userId,
				input,
				'telegram',
				telegramMessageId,
			)
		} catch (error) {
			if (hasPgErrorCode(error, PG_UNIQUE_VIOLATION))
				return { status: 'duplicate' }
			throw error
		}
	},

	update: async (
		userId: string,
		transactionId: string,
		patch: UpdateBankTransactionRequest,
	): Promise<UpdateTransactionResult> => {
		const existing = await bankTransactionsRepository.findById(
			userId,
			transactionId,
		)
		if (!existing) return { status: 'not-found' }

		// Check the result of the change, e.g. a new kind against the old category.
		const problem = await checkReferences(
			userId,
			patch.accountId ?? existing.accountId,
			patch.categoryId === undefined ? existing.categoryId : patch.categoryId,
			patch.kind ?? existing.kind,
		)
		if (problem) return { status: problem }

		// Named one by one: a client never changes source or the subscription link.
		const { accountId, categoryId, kind, amountMinor, occurredOn, note } = patch
		const transaction = await bankTransactionsRepository.update(
			userId,
			transactionId,
			{
				accountId,
				categoryId,
				kind,
				amountMinor,
				occurredOn,
				note: note === undefined ? undefined : note || null,
			},
		)
		if (!transaction) return { status: 'not-found' }
		recordTransaction('updated', transaction)
		return { status: 'saved', transaction: toTransactionResponse(transaction) }
	},

	remove: async (
		userId: string,
		transactionId: string,
	): Promise<DeleteTransactionResult> => {
		const transaction = await bankTransactionsRepository.delete(
			userId,
			transactionId,
		)
		if (!transaction) return { status: 'not-found' }
		recordTransaction('deleted', transaction)
		return { status: 'deleted' }
	},
}

export const bankSummaryService = {
	/** In, out and net for the month, per currency; no conversion between them. */
	getMonth: async (userId: string, month: Month): Promise<BankMonthSummary> => {
		const { from, to } = monthRange(month)
		const [currencies, sums] = await Promise.all([
			bankAccountsRepository.listCurrencies(userId),
			bankTransactionsRepository.sumByCurrencyBetween(userId, from, to),
		])
		const sum = (currency: string, kind: BankTransactionKind) =>
			sums.find((s) => s.currency === currency && s.kind === kind)
				?.totalMinor ?? 0
		return {
			month,
			totals: currencies.map((currency) => {
				const incomeMinor = sum(currency, 'income')
				const expenseMinor = sum(currency, 'expense')
				return {
					currency,
					incomeMinor,
					expenseMinor,
					netMinor: incomeMinor - expenseMinor,
				}
			}),
		}
	},
}

type LinkChatResult =
	| { status: 'linked'; userId: string }
	| { status: 'already-linked' }
	| { status: 'expired' }

type CreateTelegramLinkResult =
	| { status: 'created'; link: HomeBankTelegramLink }
	| { status: 'not-configured' }

export const bankTelegramService = {
	getStatus: async (userId: string): Promise<HomeBankTelegramStatus> => {
		const link = await bankTelegramLinksRepository.findByUserId(userId)
		return { connected: !!link?.chatId, available: isHomeBankBotRunning() }
	},

	createLink: async (userId: string): Promise<CreateTelegramLinkResult> => {
		const linkToken = crypto.randomUUID()
		const deepLink = buildHomeBankDeepLink(linkToken)
		if (!deepLink) return { status: 'not-configured' }
		await bankTelegramLinksRepository.setLinkToken(
			userId,
			linkToken,
			addMilliseconds(new Date(), TELEGRAM_LINK_TTL_MS),
		)
		return { status: 'created', link: { deepLink } }
	},

	/** The bot's `/start <token>`: connects the chat to the token's account. */
	linkChat: async (
		linkToken: string,
		chatId: string,
	): Promise<LinkChatResult> => {
		const linked = await bankTelegramLinksRepository.linkChat(linkToken, chatId)
		if (linked) {
			logger.info({ userId: linked.userId }, 'bank telegram connected')
			return { status: 'linked', userId: linked.userId }
		}
		// Telegram redelivers an update it got no answer for; by then the token is used up.
		const [chatLink, tokenOwner] = await Promise.all([
			bankTelegramLinksRepository.findByChatId(chatId),
			bankTelegramLinksRepository.findByLinkToken(linkToken),
		])
		const sameAccount = !tokenOwner || tokenOwner.userId === chatLink?.userId
		if (chatLink && sameAccount) return { status: 'already-linked' }
		return { status: 'expired' }
	},

	/** The linked user, or why the chat can't use Home Bank. */
	findChatUser: async (
		chatId: string,
	): Promise<
		| { status: 'ok'; userId: string }
		| { status: 'not-linked' }
		| { status: 'flag-off' }
	> => {
		const link = await bankTelegramLinksRepository.findByChatId(chatId)
		if (!link) return { status: 'not-linked' }
		if (!featureFlags.isEnabled('home-bank', { userId: link.userId }))
			return { status: 'flag-off' }
		return { status: 'ok', userId: link.userId }
	},

	/** Returns the chat that was linked, so the bot can say goodbye there. */
	disconnect: async (userId: string): Promise<string | null> => {
		const chatId = await bankTelegramLinksRepository.unlink(userId)
		if (chatId) logger.info({ userId }, 'bank telegram disconnected')
		return chatId
	},
}
