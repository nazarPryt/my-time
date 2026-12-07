import { DEFAULT_TIME_ZONE } from '@my-time/contracts'
import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const timeZoneModeEnum = pgEnum('time_zone_mode', ['auto', 'manual'])

export const users = pgTable('users', {
	id: uuid('id').primaryKey().defaultRandom(),
	email: text('email').notNull().unique(),
	name: text('name').notNull(),
	passwordHash: text('password_hash').notNull(),
	lastSeenReleaseVersion: text('last_seen_release_version'),
	// IANA name that decides "today" for this account (see shared/time-zone).
	timeZone: text('time_zone').notNull().default(DEFAULT_TIME_ZONE),
	timeZoneMode: timeZoneModeEnum('time_zone_mode').notNull().default('auto'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at').notNull().defaultNow(),
})
