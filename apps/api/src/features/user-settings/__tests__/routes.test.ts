import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { db } from '@db'
import { userSettings } from '@db/schema'
import { treaty } from '@elysiajs/eden'
import {
	AuthResponseSchema,
	DEFAULT_USER_SETTINGS,
	type RegisterRequest,
	UserSettingsSchema,
} from '@my-time/contracts'
import { app } from '@/app'
import { cleanDatabase, runMigrations } from '@/test/setup'

const api = treaty(app, { parseDate: false }).api.v1

const USER: RegisterRequest = {
	email: 'settings@example.com',
	name: 'Settings User',
	password: 'password123',
}
const OTHER_USER: RegisterRequest = {
	email: 'settings-other@example.com',
	name: 'Other Settings User',
	password: 'password123',
}

async function register(user: RegisterRequest = USER) {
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
	await cleanDatabase()
})

describe('GET /settings', () => {
	it('returns 401 when unauthenticated', async () => {
		const { status } = await api.settings.get()
		expect(status).toBe(401)
	})

	it('returns the defaults for an account that never saved a setting', async () => {
		const { headers } = await register()
		const { data, status } = await api.settings.get({ headers })
		expect(status).toBe(200)
		expect(UserSettingsSchema.parse(data)).toEqual(DEFAULT_USER_SETTINGS)
	})

	it('reads a layout that no longer exists as the default', async () => {
		const { userId, headers } = await register()
		await db
			.insert(userSettings)
			.values({ userId, settings: { homeBank: { layout: 'removed' } } })
		const { data } = await api.settings.get({ headers })
		expect(data).toEqual(DEFAULT_USER_SETTINGS)
	})
})

describe('PATCH /settings', () => {
	it('returns 401 when unauthenticated', async () => {
		const { status } = await api.settings.patch({
			homeBank: { layout: 'ledger' },
		})
		expect(status).toBe(401)
	})

	it('saves the Home Bank layout and returns it on the next read', async () => {
		const { headers } = await register()
		const patch = await api.settings.patch(
			{ homeBank: { layout: 'calendar' } },
			{ headers },
		)
		expect(patch.status).toBe(200)
		expect(patch.data).toEqual({ homeBank: { layout: 'calendar' } })

		const { data } = await api.settings.get({ headers })
		expect(data).toEqual({ homeBank: { layout: 'calendar' } })
	})

	it('keeps saved values a change leaves out', async () => {
		const { headers } = await register()
		await api.settings.patch({ homeBank: { layout: 'wallet' } }, { headers })
		const { data } = await api.settings.patch({}, { headers })
		expect(data).toEqual({ homeBank: { layout: 'wallet' } })
	})

	it('saves settings per account', async () => {
		const first = await register()
		const second = await register(OTHER_USER)
		await api.settings.patch(
			{ homeBank: { layout: 'insights' } },
			{ headers: first.headers },
		)
		const { data } = await api.settings.get({ headers: second.headers })
		expect(data).toEqual(DEFAULT_USER_SETTINGS)
	})

	it('rejects a layout that does not exist', async () => {
		const { headers } = await register()
		const { status } = await api.settings.patch(
			// @ts-expect-error — not a layout id
			{ homeBank: { layout: 'spreadsheet' } },
			{ headers },
		)
		expect(status).toBe(422)
	})
})
