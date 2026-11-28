import {
	afterEach,
	beforeEach,
	describe,
	expect,
	it,
	type Mock,
	spyOn,
} from 'bun:test'
import {
	API_PREFIX,
	HEALTH_ERRORS,
	HEALTH_ROUTES,
	HealthResponseSchema,
} from '@my-time/contracts'
import { app } from '@/app'
import { healthRepository } from '../repository'

const HEALTH_URL = `http://localhost${API_PREFIX}${HEALTH_ROUTES.prefix}`
let ping: Mock<typeof healthRepository.pingDatabase>

beforeEach(() => {
	ping = spyOn(healthRepository, 'pingDatabase')
})
afterEach(() => ping.mockRestore())

describe('GET /health', () => {
	it('answers ok without a token while the database responds', async () => {
		const response = await app.handle(new Request(HEALTH_URL))
		expect(response.status).toBe(200)
		expect(HealthResponseSchema.parse(await response.json())).toEqual({
			status: 'ok',
		})
	})

	it('answers 503 when the database query fails', async () => {
		ping.mockRejectedValueOnce(new Error('connection refused'))
		const response = await app.handle(new Request(HEALTH_URL))
		expect(response.status).toBe(503)
		expect(await response.json()).toEqual(HEALTH_ERRORS.DATABASE_UNAVAILABLE)
	})

	it('answers 503 when the database query hangs', async () => {
		ping.mockImplementationOnce(() => new Promise(() => {}))
		const response = await app.handle(new Request(HEALTH_URL))
		expect(response.status).toBe(503)
	})
})
