import {
	BANK_SUBSCRIPTION_UNITS,
	BANK_TRANSACTION_KINDS,
	BANK_TRANSACTION_SOURCES,
	type Currency,
	DEFAULT_CURRENCY,
} from '@my-time/contracts'
import { sql } from 'drizzle-orm'
import {
	bigint,
	boolean,
	check,
	date,
	index,
	integer,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from 'drizzle-orm/pg-core'
import { users } from './users'

export const bankTransactionKindEnum = pgEnum(
	'bank_transaction_kind',
	BANK_TRANSACTION_KINDS,
)

export const bankTransactionSourceEnum = pgEnum(
	'bank_transaction_source',
	BANK_TRANSACTION_SOURCES,
)

export const bankSubscriptionUnitEnum = pgEnum(
	'bank_subscription_unit',
	BANK_SUBSCRIPTION_UNITS,
)

export const bankAccounts = pgTable(
	'bank_accounts',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		currency: text('currency')
			.$type<Currency>()
			.notNull()
			.default(DEFAULT_CURRENCY),
		// Money is integer cents everywhere: floats can't store 0.1 exactly.
		openingBalanceMinor: bigint('opening_balance_minor', { mode: 'number' })
			.notNull()
			.default(0),
		isDefault: boolean('is_default').notNull().default(false),
		createdAt: timestamp('created_at').notNull().defaultNow(),
		updatedAt: timestamp('updated_at').notNull().defaultNow(),
	},
	(table) => [
		// "Cash" and "cash" would be ambiguous in a Telegram command.
		uniqueIndex('uq_bank_accounts_user_name').on(
			table.userId,
			sql`lower(${table.name})`,
		),
		uniqueIndex('uq_bank_accounts_user_default')
			.on(table.userId)
			.where(sql`${table.isDefault}`),
	],
)

// The Home Bank bot's chat link; separate from the Permesso bot's.
export const bankTelegramLinks = pgTable('bank_telegram_links', {
	userId: uuid('user_id')
		.primaryKey()
		.references(() => users.id, { onDelete: 'cascade' }),
	chatId: text('chat_id').unique(),
	linkToken: text('link_token').unique(),
	linkTokenExpiresAt: timestamp('link_token_expires_at'),
	linkedAt: timestamp('linked_at'),
})

export const bankCategories = pgTable(
	'bank_categories',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		kind: bankTransactionKindEnum('kind').notNull(),
		createdAt: timestamp('created_at').notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex('uq_bank_categories_user_kind_name').on(
			table.userId,
			table.kind,
			sql`lower(${table.name})`,
		),
	],
)

// A repeating expense; the hourly job records each due date as a transaction.
export const bankSubscriptions = pgTable(
	'bank_subscriptions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		// No cascade: an account used by a subscription can't be deleted.
		accountId: uuid('account_id')
			.notNull()
			.references(() => bankAccounts.id),
		categoryId: uuid('category_id').references(() => bankCategories.id, {
			onDelete: 'set null',
		}),
		name: text('name').notNull(),
		amountMinor: bigint('amount_minor', { mode: 'number' }).notNull(),
		unit: bankSubscriptionUnitEnum('unit').notNull(),
		every: integer('every').notNull(),
		// Occurrence k is anchor + k × every units, never counted from the last charge.
		anchorOn: date('anchor_on', { mode: 'string' }).notNull(),
		// k of the next charge and its date; both move forward in the same
		// database transaction that records the charge.
		nextIndex: integer('next_index').notNull().default(0),
		nextDueOn: date('next_due_on', { mode: 'string' }).notNull(),
		cancelledAt: timestamp('cancelled_at'),
		createdAt: timestamp('created_at').notNull().defaultNow(),
		updatedAt: timestamp('updated_at').notNull().defaultNow(),
	},
	(table) => [
		check('bank_subscriptions_amount_positive', sql`${table.amountMinor} > 0`),
		check('bank_subscriptions_every_positive', sql`${table.every} > 0`),
		index('idx_bank_subscriptions_user_id').on(table.userId),
		index('idx_bank_subscriptions_account_id').on(table.accountId),
		// The hourly job's query: active subscriptions due by today.
		index('idx_bank_subscriptions_next_due_on_active')
			.on(table.nextDueOn)
			.where(sql`${table.cancelledAt} is null`),
	],
)

export const bankTransactions = pgTable(
	'bank_transactions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		// No cascade: an account can only be deleted once it has no transactions.
		accountId: uuid('account_id')
			.notNull()
			.references(() => bankAccounts.id),
		categoryId: uuid('category_id').references(() => bankCategories.id, {
			onDelete: 'set null',
		}),
		kind: bankTransactionKindEnum('kind').notNull(),
		amountMinor: bigint('amount_minor', { mode: 'number' }).notNull(),
		occurredOn: date('occurred_on', { mode: 'string' }).notNull(),
		note: text('note'),
		source: bankTransactionSourceEnum('source').notNull().default('web'),
		// Telegram may deliver the same message twice; the unique index saves it once.
		telegramMessageId: text('telegram_message_id'),
		// Set only by the server for a charge of a subscription (source 'subscription').
		subscriptionId: uuid('subscription_id').references(
			() => bankSubscriptions.id,
			{ onDelete: 'set null' },
		),
		dueOn: date('due_on', { mode: 'string' }),
		createdAt: timestamp('created_at').notNull().defaultNow(),
		updatedAt: timestamp('updated_at').notNull().defaultNow(),
	},
	(table) => [
		check('bank_transactions_amount_positive', sql`${table.amountMinor} > 0`),
		index('idx_bank_transactions_user_occurred_on').on(
			table.userId,
			table.occurredOn,
		),
		index('idx_bank_transactions_account_id').on(table.accountId),
		uniqueIndex('uq_bank_transactions_user_telegram_message').on(
			table.userId,
			table.telegramMessageId,
		),
		// Second guard against recording one due date twice.
		uniqueIndex('uq_bank_transactions_subscription_due_on')
			.on(table.subscriptionId, table.dueOn)
			.where(sql`${table.subscriptionId} is not null`),
	],
)
