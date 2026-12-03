import { jsonb, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core'
import { users } from './users'

/**
 * One row per account that has changed a setting. `settings` holds whatever
 * shape was current when it was saved; the user-settings feature reads it
 * leniently, so a removed option falls back to its default.
 */
export const userSettings = pgTable('user_settings', {
	userId: uuid('user_id')
		.primaryKey()
		.references(() => users.id, { onDelete: 'cascade' }),
	settings: jsonb('settings').$type<unknown>().notNull(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
})
