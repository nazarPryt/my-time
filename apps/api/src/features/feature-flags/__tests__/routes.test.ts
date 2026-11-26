import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { treaty } from '@elysiajs/eden'
import {
	AuthResponseSchema,
	FeatureFlagsResponseSchema,
	type RegisterRequest,
} from '@my-time/contracts'
import { featureFlags, MemoryFeatureFlagProvider } from '@shared/feature-flags'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'

const api = treaty(app, { parseDate: false }).api.v1

if (!(featureFlags instanceof MemoryFeatureFlagProvider))
	throw new Error('tests expect FEATURE_FLAG_PROVIDER=memory')
const flags = featureFlags

async function register(email: string) {
	const user: RegisterRequest = {
		email,
		name: 'Flags',
		password: 'password123',
	}
	const { data } = await api.auth.register.post(user)
	const auth = AuthResponseSchema.parse(data)
	return {
		userId: auth.user.id,
		headers: { authorization: `Bearer ${auth.tokens.accessToken}` },
	}
}

beforeAll(async () => {
	await runMigrations()
	await cleanDatabase()
})

afterEach(async () => {
	flags.reset()
	await cleanDatabase()
})

describe('GET /feature-flags', () => {
	it('returns 401 when unauthenticated', async () => {
		const { status } = await api['feature-flags'].get()
		expect(status).toBe(401)
	})

	it('returns no flags while everything is off', async () => {
		const { headers } = await register('flags-off@example.com')
		const { data, status } = await api['feature-flags'].get({ headers })
		expect(status).toBe(200)
		expect(FeatureFlagsResponseSchema.parse(data)).toEqual({ enabled: [] })
	})

	it('returns a flag only to the users it is enabled for', async () => {
		const me = await register('flags-me@example.com')
		const other = await register('flags-other@example.com')
		flags.enable('home-bank', [me.userId])

		const mine = await api['feature-flags'].get({ headers: me.headers })
		expect(mine.data).toEqual({ enabled: ['home-bank'] })

		const theirs = await api['feature-flags'].get({ headers: other.headers })
		expect(theirs.data).toEqual({ enabled: [] })
	})
})
