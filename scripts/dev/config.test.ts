import { describe, expect, test } from 'bun:test'
import { parseArgs, readUnleashEnv } from './config'

const env = {
	UNLEASH_URL: 'http://localhost:4242/api/',
	UNLEASH_API_TOKEN: 'default:development.secret',
	UNLEASH_ADMIN_USER: 'me',
	UNLEASH_ADMIN_PASSWORD: 'pw',
}

describe('readUnleashEnv', () => {
	test('takes the UI URL from the client API URL', () => {
		expect(readUnleashEnv(env)).toEqual({
			url: 'http://localhost:4242',
			username: 'me',
			password: 'pw',
		})
		expect(
			readUnleashEnv({ ...env, UNLEASH_URL: 'http://localhost:4242/api' }).url,
		).toBe('http://localhost:4242')
	})

	test('names every missing variable', () => {
		expect(() =>
			readUnleashEnv({ UNLEASH_URL: env.UNLEASH_URL, UNLEASH_ADMIN_USER: '' }),
		).toThrow(
			'apps/api/.env is missing UNLEASH_API_TOKEN, UNLEASH_ADMIN_USER, UNLEASH_ADMIN_PASSWORD',
		)
	})
})

describe('parseArgs', () => {
	test('reads the flags and rejects anything else', () => {
		expect(parseArgs([])).toEqual({ unleash: false, grafana: false })
		expect(parseArgs(['--grafana', '--unleash'])).toEqual({
			unleash: true,
			grafana: true,
		})
		expect(parseArgs(['--nope'])).toBeUndefined()
	})
})
