import { db } from '@db'
import { users } from '@db/schema'
import { canonicalTimeZone, DEFAULT_TIME_ZONE } from '@my-time/contracts'
import { eq } from 'drizzle-orm'

// Short enough that another API instance sees a change within a minute; the
// instance that saved it forgets its copy right away.
const CACHE_TTL_MS = 60_000
const CACHE_MAX_USERS = 10_000

const cache = new Map<string, { timeZone: string; expiresAt: number }>()

/** A stored name that this runtime no longer knows reads as the default. */
export function readTimeZone(stored: string | null | undefined): string {
	return (stored && canonicalTimeZone(stored)) || DEFAULT_TIME_ZONE
}

/** The timezone that decides "today" for `userId`; the default for an unknown user. */
export async function getUserTimeZone(userId: string): Promise<string> {
	const cached = cache.get(userId)
	if (cached && cached.expiresAt > Date.now()) return cached.timeZone

	const [row] = await db
		.select({ timeZone: users.timeZone })
		.from(users)
		.where(eq(users.id, userId))
	const timeZone = readTimeZone(row?.timeZone)
	if (cache.size >= CACHE_MAX_USERS) cache.clear()
	cache.set(userId, { timeZone, expiresAt: Date.now() + CACHE_TTL_MS })
	return timeZone
}

/** Call after the account's timezone changed. */
export function forgetUserTimeZone(userId: string): void {
	cache.delete(userId)
}
