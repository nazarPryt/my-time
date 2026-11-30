import {
	BankAccountListSchema,
	BankAccountSchema,
	BankCategoryListSchema,
	BankCategorySchema,
	BankIdParamsSchema,
	BankMonthSummarySchema,
	BankTransactionListSchema,
	BankTransactionSchema,
	CreateBankAccountRequestSchema,
	CreateBankCategoryRequestSchema,
	CreateBankTransactionRequestSchema,
	HOME_BANK_ERRORS,
	HOME_BANK_ROUTES,
	HomeBankErrorSchema,
	HomeBankNotFoundErrorSchema,
	HomeBankTelegramLinkSchema,
	HomeBankTelegramStatusSchema,
	MonthQuerySchema,
	UpdateBankAccountRequestSchema,
	UpdateBankTransactionRequestSchema,
} from '@my-time/contracts'
import { featureMacro } from '@shared/feature-flags'
import { Elysia } from 'elysia'
import {
	bankAccountsService,
	bankCategoriesService,
	bankSummaryService,
	bankTelegramService,
	bankTransactionsService,
} from './service'
import {
	handleHomeBankWebhook,
	sendHomeBankDisconnectedNotice,
} from './telegram/bot'

const REFERENCE_ERRORS = {
	'invalid-account': HOME_BANK_ERRORS.INVALID_ACCOUNT,
	'invalid-category': HOME_BANK_ERRORS.INVALID_CATEGORY,
} as const

// Every route answers 404 while the home-bank flag is off for the user.
export const homeBankPlugin = new Elysia({ prefix: HOME_BANK_ROUTES.prefix })
	// No auth: Telegram calls it, authenticated by the secret-token header in the handler.
	.post(HOME_BANK_ROUTES.telegramWebhook, ({ request }) =>
		handleHomeBankWebhook(request),
	)
	.use(featureMacro)
	.guard({ feature: 'home-bank' }, (app) =>
		app
			.get(
				HOME_BANK_ROUTES.accounts,
				({ userId }) => bankAccountsService.list(userId),
				{ response: { 200: BankAccountListSchema } },
			)
			.post(
				HOME_BANK_ROUTES.accounts,
				async ({ userId, body, status }) => {
					const result = await bankAccountsService.create(userId, body)
					if (result.status === 'name-taken')
						return status('Conflict', HOME_BANK_ERRORS.ACCOUNT_NAME_TAKEN)
					return status('Created', result.account)
				},
				{
					body: CreateBankAccountRequestSchema,
					response: { 201: BankAccountSchema, 409: HomeBankErrorSchema },
				},
			)
			.patch(
				HOME_BANK_ROUTES.accountById,
				async ({ userId, params, body, status }) => {
					const result = await bankAccountsService.rename(
						userId,
						params.id,
						body.name,
					)
					if (result.status === 'not-found')
						return status('Not Found', HOME_BANK_ERRORS.ACCOUNT_NOT_FOUND)
					if (result.status === 'name-taken')
						return status('Conflict', HOME_BANK_ERRORS.ACCOUNT_NAME_TAKEN)
					return result.account
				},
				{
					params: BankIdParamsSchema,
					body: UpdateBankAccountRequestSchema,
					response: {
						200: BankAccountSchema,
						404: HomeBankNotFoundErrorSchema,
						409: HomeBankErrorSchema,
					},
				},
			)
			.delete(
				HOME_BANK_ROUTES.accountById,
				async ({ userId, params, set, status }) => {
					const result = await bankAccountsService.remove(userId, params.id)
					if (result.status === 'not-found')
						return status('Not Found', HOME_BANK_ERRORS.ACCOUNT_NOT_FOUND)
					if (result.status === 'not-empty')
						return status('Conflict', HOME_BANK_ERRORS.ACCOUNT_NOT_EMPTY)
					set.status = 'No Content'
				},
				{
					params: BankIdParamsSchema,
					response: {
						404: HomeBankNotFoundErrorSchema,
						409: HomeBankErrorSchema,
					},
				},
			)
			.get(
				HOME_BANK_ROUTES.categories,
				({ userId }) => bankCategoriesService.list(userId),
				{ response: { 200: BankCategoryListSchema } },
			)
			.post(
				HOME_BANK_ROUTES.categories,
				async ({ userId, body, status }) => {
					const result = await bankCategoriesService.create(userId, body)
					if (result.status === 'name-taken')
						return status('Conflict', HOME_BANK_ERRORS.CATEGORY_NAME_TAKEN)
					return status('Created', result.category)
				},
				{
					body: CreateBankCategoryRequestSchema,
					response: { 201: BankCategorySchema, 409: HomeBankErrorSchema },
				},
			)
			.get(
				HOME_BANK_ROUTES.transactions,
				({ userId, query }) =>
					bankTransactionsService.listMonth(userId, query.month),
				{
					query: MonthQuerySchema,
					response: { 200: BankTransactionListSchema },
				},
			)
			.post(
				HOME_BANK_ROUTES.transactions,
				async ({ userId, body, status }) => {
					const result = await bankTransactionsService.create(userId, body)
					if (result.status === 'saved')
						return status('Created', result.transaction)
					return status('Bad Request', REFERENCE_ERRORS[result.status])
				},
				{
					body: CreateBankTransactionRequestSchema,
					response: { 201: BankTransactionSchema, 400: HomeBankErrorSchema },
				},
			)
			.patch(
				HOME_BANK_ROUTES.transactionById,
				async ({ userId, params, body, status }) => {
					const result = await bankTransactionsService.update(
						userId,
						params.id,
						body,
					)
					if (result.status === 'saved') return result.transaction
					if (result.status === 'not-found')
						return status('Not Found', HOME_BANK_ERRORS.TRANSACTION_NOT_FOUND)
					return status('Bad Request', REFERENCE_ERRORS[result.status])
				},
				{
					params: BankIdParamsSchema,
					body: UpdateBankTransactionRequestSchema,
					response: {
						200: BankTransactionSchema,
						400: HomeBankErrorSchema,
						404: HomeBankNotFoundErrorSchema,
					},
				},
			)
			.delete(
				HOME_BANK_ROUTES.transactionById,
				async ({ userId, params, set, status }) => {
					const result = await bankTransactionsService.remove(userId, params.id)
					if (result.status === 'not-found')
						return status('Not Found', HOME_BANK_ERRORS.TRANSACTION_NOT_FOUND)
					set.status = 'No Content'
				},
				{
					params: BankIdParamsSchema,
					response: { 404: HomeBankNotFoundErrorSchema },
				},
			)
			.get(
				HOME_BANK_ROUTES.summary,
				({ userId, query }) => bankSummaryService.getMonth(userId, query.month),
				{
					query: MonthQuerySchema,
					response: { 200: BankMonthSummarySchema },
				},
			)
			.get(
				HOME_BANK_ROUTES.telegram,
				({ userId }) => bankTelegramService.getStatus(userId),
				{ response: { 200: HomeBankTelegramStatusSchema } },
			)
			.post(
				HOME_BANK_ROUTES.telegramLink,
				async ({ userId, status }) => {
					const result = await bankTelegramService.createLink(userId)
					if (result.status === 'not-configured')
						return status(
							'Service Unavailable',
							HOME_BANK_ERRORS.TELEGRAM_NOT_CONFIGURED,
						)
					return result.link
				},
				{
					response: {
						200: HomeBankTelegramLinkSchema,
						503: HomeBankErrorSchema,
					},
				},
			)
			.delete(
				HOME_BANK_ROUTES.telegram,
				async ({ userId }) => {
					const chatId = await bankTelegramService.disconnect(userId)
					// Not awaited: a slow Telegram must not make a finished disconnect look failed.
					if (chatId) void sendHomeBankDisconnectedNotice(chatId)
					return bankTelegramService.getStatus(userId)
				},
				{ response: { 200: HomeBankTelegramStatusSchema } },
			),
	)
