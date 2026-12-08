import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { db } from '@db'
import { users } from '@db/schema'
import { treaty } from '@elysiajs/eden'
import {
	AccountTimeZoneSchema,
	AuthResponseSchema,
	DEFAULT_TIME_ZONE,
	MeResponseSchema,
	type RegisterRequest,
} from '@my-time/contracts'
import { getUserTimeZone } from '@shared/time-zone'
import { eq } from 'drizzle-orm'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'

const api = treaty(app, { parseDate: false }).api.v1

const USER: RegisterRequest = {
	email: 'time-zone@example.com',
	name: 'Time Zone User',
	password: 'password123',
}

async function register(user: RegisterRequest = USER) {
	const { data } = await api.auth.register.post(user)
	const auth = AuthResponseSchema.parse(data)
	return {
		auth,
		userId: auth.user.id,
		headers: { authorization: `Bearer ${auth.tokens.accessToken}` },
	}
}

async function me(headers: Record<string, string>) {
	const { data } = await api.auth.me.get({ headers })
	return MeResponseSchema.parse(data)
}

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	await cleanDatabase()
})

describe('account timezone on sign-up', () => {
	it('keeps the device timezone sent with register, in auto mode', async () => {
		const { auth, headers } = await register({
			...USER,
			timeZone: 'America/New_York',
		})
		expect(auth.user.timeZone).toBe('America/New_York')
		expect(auth.user.timeZoneMode).toBe('auto')
		expect(await me(headers)).toMatchObject({
			timeZone: 'America/New_York',
			timeZoneMode: 'auto',
		})
	})

	it('uses the default without a timezone', async () => {
		const { headers } = await register()
		expect((await me(headers)).timeZone).toBe(DEFAULT_TIME_ZONE)
	})

	it('signs up with the default when the device sends an unknown name', async () => {
		const { auth } = await register({ ...USER, timeZone: 'Mars/Olympus' })
		expect(auth.user.timeZone).toBe(DEFAULT_TIME_ZONE)
	})
})

describe('PUT /settings/time-zone', () => {
	it('returns 401 when unauthenticated', async () => {
		const { status } = await api.settings['time-zone'].put({
			timeZone: 'Asia/Tokyo',
			timeZoneMode: 'manual',
		})
		expect(status).toBe(401)
	})

	it('rejects a name Intl does not know', async () => {
		const { headers } = await register()
		const { status } = await api.settings['time-zone'].put(
			{ timeZone: 'Not/AZone', timeZoneMode: 'manual' },
			{ headers },
		)
		expect(status).toBe(422)
	})

	it('rejects an unknown mode', async () => {
		const { headers } = await register()
		const { status } = await api.settings['time-zone'].put(
			// @ts-expect-error: not a mode
			{ timeZone: 'Asia/Tokyo', timeZoneMode: 'sometimes' },
			{ headers },
		)
		expect(status).toBe(422)
	})

	it('saves the timezone and mode, and /auth/me returns them', async () => {
		const { headers } = await register()
		const { data, status } = await api.settings['time-zone'].put(
			{ timeZone: 'Asia/Tokyo', timeZoneMode: 'manual' },
			{ headers },
		)
		expect(status).toBe(200)
		expect(AccountTimeZoneSchema.parse(data)).toEqual({
			timeZone: 'Asia/Tokyo',
			timeZoneMode: 'manual',
		})
		expect(await me(headers)).toMatchObject({
			timeZone: 'Asia/Tokyo',
			timeZoneMode: 'manual',
		})
	})

	it('takes effect at once for the API, despite the cached value', async () => {
		const { userId, headers } = await register()
		expect(await getUserTimeZone(userId)).toBe(DEFAULT_TIME_ZONE)

		await api.settings['time-zone'].put(
			{ timeZone: 'Pacific/Kiritimati', timeZoneMode: 'auto' },
			{ headers },
		)
		expect(await getUserTimeZone(userId)).toBe('Pacific/Kiritimati')
	})
})

describe('a stored timezone that is no longer valid', () => {
	it('reads as the default', async () => {
		const { userId, headers } = await register()
		await db
			.update(users)
			.set({ timeZone: 'Gone/Away' })
			.where(eq(users.id, userId))

		expect((await me(headers)).timeZone).toBe(DEFAULT_TIME_ZONE)
	})
})
