// Fills the development database with history, so the dashboard's charts and
// the push-ups calendar have something to show:
//
//   bun --filter api db:seed                       every account
//   bun --filter api db:seed -- --email me@x.com   one account
//
// Only days with nothing recorded get data, and never today, so it is safe to
// run again and never touches what you logged yourself. Past months get push-up
// goals only while the account has none.
import { and, eq, gte } from 'drizzle-orm'
import { client, db } from '../src/db'
import {
	timeSessions,
	users,
	workoutGoals,
	workoutSets,
} from '../src/db/schema'
import {
	workoutGoalHistory,
	workoutHistory,
	workSessionHistory,
} from '../src/db/seed/dev-history'
import { logger } from '../src/shared/logger'
import {
	dateKey,
	dayRange,
	monthKey,
	readTimeZone,
} from '../src/shared/time-zone'

const WORKOUT_DAYS = 120
const WORK_DAYS = 45
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1'])

function assertDevelopmentDatabase() {
	const host = new URL(process.env.DATABASE_URL ?? '').hostname
	if (process.env.NODE_ENV === 'production' || !LOCAL_HOSTS.has(host)) {
		throw new Error(
			`Refusing to seed: DATABASE_URL must point at a local database (got "${host}")`,
		)
	}
}

function emailArgument(): string | null {
	const index = process.argv.indexOf('--email')
	return index === -1 ? null : (process.argv[index + 1] ?? null)
}

async function seedUser(user: { id: string; email: string; timeZone: string }) {
	const timeZone = readTimeZone(user.timeZone)
	const now = new Date()
	// Days before today, oldest last; today is left to the user.
	const pastDays = dayRange(timeZone, now, WORKOUT_DAYS + 1).slice(1)
	const since = pastDays[pastDays.length - 1].start

	const existingSets = await db
		.select({ createdAt: workoutSets.createdAt })
		.from(workoutSets)
		.where(
			and(eq(workoutSets.userId, user.id), gte(workoutSets.createdAt, since)),
		)
	const setDays = new Set(
		existingSets.map((s) => dateKey(s.createdAt, timeZone)),
	)
	const sets = workoutHistory(
		pastDays.filter((day) => !setDays.has(day.date)),
		`${user.id}:workout`,
	)

	// The months before this one, oldest first; this month carries the last.
	const thisMonth = monthKey(now, timeZone)
	const pastMonths = [...new Set(pastDays.map((day) => day.date.slice(0, 7)))]
		.filter((month) => month !== thisMonth)
		.reverse()
	const [anyGoal] = await db
		.select({ id: workoutGoals.id })
		.from(workoutGoals)
		.where(eq(workoutGoals.userId, user.id))
		.limit(1)
	const goals = anyGoal ? [] : workoutGoalHistory(pastMonths)

	const existingSessions = await db
		.select({ startedAt: timeSessions.startedAt })
		.from(timeSessions)
		.where(
			and(eq(timeSessions.userId, user.id), gte(timeSessions.startedAt, since)),
		)
	const sessionDays = new Set(
		existingSessions.map((s) => dateKey(s.startedAt, timeZone)),
	)
	const sessions = workSessionHistory(
		pastDays.slice(0, WORK_DAYS).filter((day) => !sessionDays.has(day.date)),
		`${user.id}:work`,
	)

	if (sets.length) {
		await db.insert(workoutSets).values(
			sets.map((s) => ({
				userId: user.id,
				reps: s.reps,
				createdAt: s.createdAt,
			})),
		)
	}
	if (goals.length) {
		await db
			.insert(workoutGoals)
			.values(goals.map((g) => ({ userId: user.id, ...g })))
	}
	if (sessions.length) {
		await db.insert(timeSessions).values(
			sessions.map((s) => ({
				userId: user.id,
				startedAt: s.startedAt,
				endedAt: s.endedAt,
			})),
		)
	}
	logger.info(
		{
			email: user.email,
			workoutSets: sets.length,
			workoutGoals: goals.length,
			workSessions: sessions.length,
		},
		'seeded development history',
	)
}

assertDevelopmentDatabase()
const email = emailArgument()
const accounts = await db
	.select({ id: users.id, email: users.email, timeZone: users.timeZone })
	.from(users)
	.where(email ? eq(users.email, email) : undefined)

if (accounts.length === 0) {
	logger.warn(
		{ email },
		'no accounts to seed: register in the web app first, then run this again',
	)
}
for (const account of accounts) await seedUser(account)
await client.end()
