import {
	DEFAULT_EXERCISE_TYPE,
	DEFAULT_WORKOUT_GOAL_REPS,
	type ExerciseType,
	type Month,
} from '@my-time/contracts'
import { sql } from 'drizzle-orm'
import {
	check,
	integer,
	pgTable,
	text,
	timestamp,
	unique,
	uuid,
} from 'drizzle-orm/pg-core'
import { users } from './users'

/**
 * One row per month whose goal was set. A month without a row keeps the goal
 * of the latest month before it that has one (see the workout repository).
 */
export const workoutGoals = pgTable(
	'workout_goals',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		exerciseType: text('exercise_type')
			.$type<ExerciseType>()
			.notNull()
			.default(DEFAULT_EXERCISE_TYPE),
		/** "2026-12" in the account's timezone; sorts like the calendar. */
		month: text('month').$type<Month>().notNull(),
		targetReps: integer('target_reps')
			.notNull()
			.default(DEFAULT_WORKOUT_GOAL_REPS),
		updatedAt: timestamp('updated_at').notNull().defaultNow(),
	},
	(table) => [
		unique().on(table.userId, table.exerciseType, table.month),
		check(
			'workout_goals_month_format',
			sql`${table.month} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
		),
	],
)
