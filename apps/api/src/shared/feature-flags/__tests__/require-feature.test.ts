import { afterEach, beforeAll, describe, expect, it } from 'bun:test'
import { jwt } from '@elysiajs/jwt'
import { FEATURE_FLAG_ERRORS } from '@my-time/contracts'
import { API_CONFIG } from '@shared/api-config'
import { Elysia } from 'elysia'
import { MemoryFeatureFlagProvider } from '../memory-provider'
import { featureFlags } from '../provider'
import { featureMacro } from '../require-feature'

if (!(featureFlags instanceof MemoryFeatureFlagProvider))
	throw new Error('tests expect FEATURE_FLAG_PROVIDER=memory')
const flags = featureFlags

const app = new Elysia()
	.use(featureMacro)
	.guard({ feature: 'home-bank' }, (app) =>
		app.get('/secret', ({ userId }) => `ok ${userId}`),
	)

const signer = jwt({ name: 'jwt', secret: API_CONFIG.JWT_SECRET }).decorator.jwt
const tokens = new Map<string, string>()

function get(userId?: string) {
	const token = userId ? tokens.get(userId) : undefined
	return app.handle(
		new Request('http://localhost/secret', {
			headers: token ? { authorization: `Bearer ${token}` } : {},
		}),
	)
}

beforeAll(async () => {
	for (const userId of ['user-1', 'user-2'])
		tokens.set(userId, await signer.sign({ sub: userId }))
})

afterEach(() => flags.reset())

describe('featureMacro', () => {
	it('still requires a login', async () => {
		flags.enable('home-bank')
		expect((await get()).status).toBe(401)
	})

	it('answers 404 while the flag is off', async () => {
		const response = await get('user-1')
		expect(response.status).toBe(404)
		expect(await response.json()).toEqual(FEATURE_FLAG_ERRORS.NOT_FOUND)
	})

	it('lets only the users the flag is on for through', async () => {
		flags.enable('home-bank', ['user-1'])
		const allowed = await get('user-1')
		expect(allowed.status).toBe(200)
		expect(await allowed.text()).toBe('ok user-1')
		expect((await get('user-2')).status).toBe(404)
	})
})
